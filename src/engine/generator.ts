import { useSyncExternalStore } from 'react';
import { db, getSetQuestions, getSettings } from '../db';
import { endOfGroup } from '../domain/groups';
import { currentTopic, easier, isLegacyTopic } from '../domain/blueprint';
import { buildMultiPrompt, buildPassagePrompt, buildPrompt, buildRewritePrompt, SYSTEM_PROMPT } from '../domain/prompts';
import { parseAiQuestions, salvageQuestions } from '../domain/schemas';
import { loadMath, validateQuestion } from '../domain/validators';
import { keyBalancer, keyIndex, placeKey } from '../domain/shuffle';
import { ProviderError } from '../providers';
import type { BatchItem, PlanBatch, QSet, Question, Subtest } from '../domain/types';
import { uid } from '../lib/id';
import { batchLabel, groupBatches, groupCap, isPassageBatch, isProcedural, passageSizes, takeGroup } from './plan';
import { isLimited, keyUsage, limitsOf, QuotaExhaustedError } from './quota';
import { isCrossCheckable, openCheckerSession, runCrossCheck } from './crosscheck';
import { callAndParse, callAndParsePassages, callModel, openSession, type ModelSession } from './session';
import { errorText, isQuotaError } from './storage';
import { logError } from '../lib/errorLog';
import { controllers } from './running';
import { AUTO_REPAIR_REQUESTS, needsAutoRepair, onlyGiveaway, repairWith } from './repair';
import { addUsage } from './usage';
import { examRank } from '../domain/examPackage';

export interface GenProgress {
  setId: string;
  running: boolean;
  done: number;
  total: number;
  current: string[];
  log: { at: number; level: 'info' | 'error'; message: string }[];
  /** Set while the run waits for a per-minute quota window. */
  waitUntil?: number;
  waitReason?: string;
}

// ---- tiny external store so progress survives page navigation ----
const progress = new Map<string, GenProgress>();
const listeners = new Set<() => void>();
let snapshot = new Map(progress);
function emit() {
  snapshot = new Map(progress);
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}
export function useGenProgress(setId: string | undefined): GenProgress | undefined {
  const map = useSyncExternalStore(subscribe, () => snapshot);
  return setId ? map.get(setId) : undefined;
}
function update(setId: string, patch: Partial<GenProgress>) {
  const cur = progress.get(setId) ?? { setId, running: false, done: 0, total: 0, current: [], log: [] };
  progress.set(setId, { ...cur, ...patch });
  emit();
}
function log(setId: string, level: 'info' | 'error', message: string) {
  const cur = progress.get(setId);
  update(setId, { log: [...(cur?.log ?? []), { at: Date.now(), level, message }].slice(-50) });
}

const subtestOrder = (q: Question) => examRank(q.subtest);

/** Append questions to a set, keeping TWK → TIU → TKP grouping. */
export async function appendToSet(setId: string, questions: Question[], afterId?: string) {
  await db.transaction('rw', db.sets, db.questions, async () => {
    const set = await db.sets.get(setId);
    if (!set) return;
    await db.questions.bulkPut(questions);
    let ids = [...set.questionIds];
    if (afterId && ids.includes(afterId)) {
      // After a passage question means after its whole group, which must not be split.
      const after = endOfGroup(
        (await db.questions.bulkGet(ids)).filter((q): q is Question => !!q),
        afterId,
      );
      ids.splice(ids.indexOf(after) + 1, 0, ...questions.map((q) => q.id));
    } else {
      ids.push(...questions.map((q) => q.id));
      const all = (await db.questions.bulkGet(ids)).filter((q): q is Question => !!q);
      ids = all
        .map((q, i) => ({ q, i }))
        .sort((a, b) => subtestOrder(a.q) - subtestOrder(b.q) || a.i - b.i)
        .map((x) => x.q.id);
    }
    await db.sets.update(setId, { questionIds: ids, updatedAt: Date.now() });
  });
}

async function knownHashes(): Promise<Set<string>> {
  const hashes = new Set<string>();
  await db.questions.each((q) => hashes.add(q.hash));
  return hashes;
}

async function recentStems(subtest: string, topics: string[]): Promise<string[]> {
  const per = Math.max(2, Math.ceil(15 / topics.length));
  const out: string[] = [];
  for (const t of topics) {
    const rows = await db.questions
      .where('topic')
      .equals(t)
      .filter((q) => q.subtest === subtest)
      .reverse()
      .limit(per)
      .toArray();
    out.push(...rows.map((q) => q.stem));
  }
  return out;
}

// The figural and data generators are only needed while questions are being made.
const procedural = () => import('../domain/procedural');

/** Patterns of the latest figural questions of a topic in the bank, newest first, so new ones differ. */
async function recentFigural(topic: string): Promise<string[]> {
  const rows = await db.questions.where('topic').equals(topic).toArray();
  return rows
    .filter((q) => q.figureMeta)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 200)
    .map((q) => q.figureMeta!.signature);
}

/**
 * Where the next question of a reply goes: its sub-test (named by the question, or the first
 * one still short when it names none), the batch it fills, and the planned slot (topic and
 * difficulty) it takes. Null when every slot is already filled.
 */
export function slotFor(group: PlanBatch[], taken: Map<Subtest, number>, named?: unknown): { subtest: Subtest; batch: PlanBatch; item: BatchItem } | null {
  const subtests = [...new Set(group.map((b) => b.subtest))];
  const room = (s: Subtest) => group.filter((b) => b.subtest === s).reduce((n, b) => n + b.count, 0) - (taken.get(s) ?? 0);
  const name = String(named ?? '')
    .trim()
    .toUpperCase();
  const subtest = subtests.length === 1 ? subtests[0] : (subtests.find((s) => s.toUpperCase() === name) ?? subtests.find((s) => room(s) > 0));
  if (!subtest || room(subtest) <= 0) return null;
  let k = taken.get(subtest) ?? 0;
  for (const batch of group.filter((b) => b.subtest === subtest)) {
    if (k < batch.count) return { subtest, batch, item: batch.items[k] };
    k -= batch.count;
  }
  return null;
}

type Balance = ReturnType<typeof keyBalancer>;
const warnings = (q: Question) => q.flags.filter((f) => f.severity === 'warn').length;

/**
 * Check a new question and move its answer to where the set needs one, so answers follow no
 * pattern (see domain/shuffle). The move is kept only when it raises no new doubt, e.g. a letter
 * in the explanation the renaming could not follow.
 */
function arranged(q: Question, hashes: Set<string>, balance: Balance): Question {
  const checked = validateQuestion(q, hashes);
  let v = checked;
  if (q.source === 'ai') {
    const moved = placeKey(checked, balance.next());
    if (moved !== checked) {
      const again = validateQuestion(moved, hashes);
      // A key the calculation corrected says so even after the move.
      const note = checked.flags.filter((f) => f.kind === 'math-corrected');
      if (warnings(again) <= warnings(checked)) v = { ...again, flags: [...again.flags, ...note] };
    }
  }
  balance.record(keyIndex(v));
  return v;
}

/**
 * Saves questions while the model is still writing its reply: each one is checked, stored and
 * shown the moment its JSON object is complete, instead of when the whole reply is in. A reply
 * cut off half-way therefore still keeps every question finished before the cut.
 */
function liveQuestions(set: QSet, group: PlanBatch[], hashes: Set<string>, balance: Balance, onStored: () => void) {
  const taken = new Map<Subtest, number>();
  const stored = new Map<string, Question[]>(group.map((b) => [b.id, []]));
  let seen = 0;
  let lastLength = 0;
  let chain: Promise<void> = Promise.resolve();

  async function store(raw: unknown) {
    const slot = slotFor(group, taken, (raw as { subtest?: unknown } | null)?.subtest);
    if (!slot) return;
    let q: Question | undefined;
    try {
      [q] = parseAiQuestions(JSON.stringify({ questions: [raw] }), { subtest: slot.subtest, items: [slot.item], setId: set.id });
    } catch {
      return; // An unusable question leaves its slot for the next one.
    }
    if (!q) return;
    taken.set(slot.subtest, (taken.get(slot.subtest) ?? 0) + 1);
    await loadMath();
    const v = arranged({ ...q, originSetId: set.id }, hashes, balance);
    hashes.add(v.hash);
    await appendToSet(set.id, [v]);
    stored.get(slot.batch.id)!.push(v);
    onStored();
  }

  /** The reply so far. A shorter one than last time means a retry started over. */
  function feed(text: string) {
    if (text.length < lastLength) seen = 0;
    lastLength = text.length;
    const raws = salvageQuestions(text);
    for (; seen < raws.length; seen++) {
      const raw = raws[seen];
      chain = chain.then(() => store(raw));
    }
  }

  /** The whole reply: stores what is left and returns each batch's questions. */
  async function finish(text: string): Promise<Question[][]> {
    feed(text);
    await chain;
    if (![...stored.values()].some((q) => q.length)) throw new Error('Respons AI tidak berisi soal yang valid.');
    return group.map((b) => stored.get(b.id)!);
  }

  return { feed, finish };
}

/**
 * Get the questions for a group of batches in one request (or from the procedural generators),
 * per batch in the group's order. AI questions are stored as they arrive (`stored`).
 */
async function fetchGroup(
  set: QSet,
  group: PlanBatch[],
  session: ModelSession | null,
  signal: AbortSignal,
  hashes: Set<string>,
  balance: Balance,
  onStored: () => void,
): Promise<{ questions: Question[][]; stored: boolean }> {
  const onUsage = (i: number, o: number) => addUsage(set.id, i, o);
  if (group.length === 1) {
    const batch = group[0];
    if (isProcedural(batch)) {
      const topic = batch.items[0].topic;
      return { questions: [(await procedural()).generateProcedural(topic, batch.items[0].difficulty, batch.count, { recent: await recentFigural(topic) })], stored: false };
    }
    if (!session) throw new Error('Belum ada API key.');
    if (isPassageBatch(batch)) {
      // A passage and its questions are checked together, so they are stored together.
      const sizes = passageSizes(batch.count);
      const prompt = buildPassagePrompt({ items: batch.items, sizes, avoid: await recentStems(batch.subtest, [batch.items[0].topic]) });
      return { questions: [await callAndParsePassages(session, prompt, { items: batch.items, sizes, setId: set.id }, signal, onUsage)], stored: false };
    }
  }
  if (!session) throw new Error('Belum ada API key.');
  // Sub-tests in the order they were planned; any exam package's sub-tests work.
  const subtests = [...new Set(group.map((b) => b.subtest))];
  const itemsOf = (s: Subtest) => group.filter((b) => b.subtest === s).flatMap((b) => b.items);
  const avoidFor = (s: Subtest) => recentStems(s, [...new Set(itemsOf(s).map((i) => i.topic))]);
  let prompt: string;
  if (subtests.length === 1) {
    const subtest = subtests[0];
    // Batches modelled on existing questions are always sent alone (see takeGroup).
    const basedOn = group[0].basedOn ? ((await db.questions.bulkGet(group[0].basedOn)).filter(Boolean) as Question[]) : undefined;
    prompt = buildPrompt({ subtest, items: itemsOf(subtest), avoid: await avoidFor(subtest), basedOn });
  } else {
    prompt = buildMultiPrompt(await Promise.all(subtests.map(async (subtest) => ({ subtest, items: itemsOf(subtest), avoid: await avoidFor(subtest) }))));
  }
  const live = liveQuestions(set, group, hashes, balance, onStored);
  const questions = await callModel(session, { system: SYSTEM_PROMPT, prompt, onText: live.feed }, (text) => live.finish(text), signal, onUsage);
  return { questions, stored: true };
}

/** Save a batch's questions (unless already stored as they arrived) and queue only what is still missing. */
async function storeBatch(set: QSet, batch: PlanBatch, questions: Question[], hashes: Set<string>, balance: Balance, alreadyStored: boolean) {
  let validated = questions.slice(0, batch.count);
  if (!alreadyStored) {
    await loadMath();
    validated = validated.map((q) => {
      const v = arranged({ ...q, originSetId: set.id }, hashes, balance);
      hashes.add(v.hash);
      return v;
    });
    await appendToSet(set.id, validated);
  }
  // Keep what we got; queue only the missing items instead of redoing the whole batch.
  const leftover = finishBatch(batch, validated.length);
  await db.transaction('rw', db.sets, async () => {
    const cur = await db.sets.get(set.id);
    if (!cur) return;
    const batches = cur.batches.flatMap((b) => (b.id === batch.id ? [leftover.done, ...(leftover.rest ? [leftover.rest] : [])] : [b]));
    await db.sets.update(set.id, { batches, updatedAt: Date.now() });
  });
  return { added: validated.length, ids: validated.map((q) => q.id), rest: leftover.rest };
}

/** Split a batch into the part that was produced and the items still missing. */
export function finishBatch(batch: PlanBatch, produced: number): { done: PlanBatch; rest?: PlanBatch } {
  const n = Math.min(produced, batch.count);
  const done: PlanBatch = { ...batch, items: batch.items.slice(0, n), count: n, status: 'done', error: undefined };
  if (n >= batch.count) return { done: { ...done, items: batch.items, count: batch.count } };
  const items = batch.items.slice(n);
  return {
    done,
    rest: { id: uid(), subtest: batch.subtest, items, count: items.length, status: 'pending', basedOn: batch.basedOn?.slice(n) },
  };
}

async function setBatch(setId: string, batchId: string, patch: Partial<PlanBatch>) {
  await db.transaction('rw', db.sets, async () => {
    const set = await db.sets.get(setId);
    if (!set) return;
    await db.sets.update(setId, { batches: set.batches.map((b) => (b.id === batchId ? { ...b, ...patch } : b)), updatedAt: Date.now() });
  });
}

const label = batchLabel;
const groupLabel = (g: PlanBatch[]) => (g.length === 1 ? label(g[0]) : `${[...new Set(g.map((b) => b.subtest))].join(' + ')} (${g.reduce((n, b) => n + b.count, 0)} soal)`);

const fmtWait = (ms: number) => (ms >= 60_000 ? `${Math.ceil(ms / 60_000)} menit` : `${Math.ceil(ms / 1000)} detik`);

export function isRunning(setId: string) {
  return controllers.has(setId);
}

/** Generate every pending or failed batch. Safe to call again to resume. */
export async function startGeneration(setId: string): Promise<void> {
  if (controllers.has(setId)) return;
  const set = await db.sets.get(setId);
  if (!set) return;
  const settings = await getSettings();
  const todo = set.batches.filter((b) => b.status !== 'done');
  const total = set.batches.reduce((n, b) => n + b.count, 0);
  const doneCount = set.batches.filter((b) => b.status === 'done').reduce((n, b) => n + b.count, 0);

  let session: ModelSession | null = null;
  if (todo.some((b) => !isProcedural(b))) {
    try {
      session = await openSession(set.keyId, set.model);
      session.newSet = setId;
      session.onSwap = (from, to) => log(setId, 'info', `Model ${from} tidak tersedia lagi; otomatis beralih ke ${to}.`);
      session.onWait = (ms, reason) => {
        update(setId, { waitUntil: Date.now() + ms, waitReason: reason });
        log(setId, 'info', `Menunggu ${fmtWait(ms)} (${reason}) agar tidak melewati batas kuota.`);
      };
      const u = await keyUsage(session.key);
      if (u.blockedUntil || (u.remainingToday !== null && u.remainingToday <= 0)) {
        throw new QuotaExhaustedError(u.blockedUntil ?? u.resetAt, u.today, u.limits.rpd);
      }
    } catch (e) {
      update(setId, { running: false, total, done: doneCount });
      log(setId, 'error', (e as Error).message);
      return;
    }
  }

  const ctrl = new AbortController();
  controllers.set(setId, ctrl);
  await db.sets.update(setId, { status: 'generating' });
  update(setId, { running: true, total, done: doneCount, current: [], log: [] });
  const limited = session ? isLimited(limitsOf(session.key)) : false;
  const cap = groupCap(session ? limitsOf(session.key) : undefined, settings.questionsPerRequest);
  const aiBatches = groupBatches(todo, cap).filter((g) => !isProcedural(g[0])).length;
  if (session && limited) {
    const u = await keyUsage(session.key);
    log(
      setId,
      'info',
      `Mulai: ${aiBatches} request AI · model ${session.cfg.model} · kuota hari ini ${u.remainingToday === null ? 'tanpa batas' : `sisa ${u.remainingToday}/${u.limits.rpd}`}` +
        (u.limits.rpm ? ` · maks ${u.limits.rpm}/menit` : '') +
        '.',
    );
  } else {
    log(setId, 'info', `Mulai: ${todo.length} batch${session ? ` · model ${session.cfg.model}` : ''}.`);
  }

  const hashes = await knownHashes();
  // Answers go where the set needs them, counting the questions it already has (a resumed run).
  const balance = keyBalancer((await getSetQuestions(set)).map(keyIndex));
  // Procedural (free) batches first, so they're done even if the AI quota runs out.
  const queue = [...todo.filter(isProcedural), ...todo.filter((b) => !isProcedural(b))];
  let failures = 0;
  let quotaStop: QuotaExhaustedError | null = null;
  const producedIds: string[] = [];
  const worker = async () => {
    while (queue.length && !ctrl.signal.aborted) {
      // On a rationed key, one request carries as many pending batches as fit.
      const group = takeGroup(queue, cap);
      const name = groupLabel(group);
      update(setId, { current: [...(progress.get(setId)?.current ?? []), name] });
      try {
        // Each AI question counts (and shows on the set page) as soon as it is written.
        const bump = () => update(setId, { done: (progress.get(setId)?.done ?? 0) + 1, waitUntil: undefined, waitReason: undefined });
        const results = await fetchGroup(set, group, session, ctrl.signal, hashes, balance, bump);
        for (const [k, batch] of group.entries()) {
          const r = await storeBatch(set, batch, results.questions[k], hashes, balance, results.stored);
          producedIds.push(...r.ids);
          if (!results.stored) update(setId, { done: (progress.get(setId)?.done ?? 0) + r.added });
          if (r.rest) {
            log(setId, 'info', `${label(batch)}: ${r.added}/${batch.count} soal diterima; ${r.rest.count} sisanya diminta ulang.`);
            queue.push(r.rest);
          }
        }
        update(setId, { waitUntil: undefined, waitReason: undefined });
      } catch (e) {
        if ((e as Error).name === 'AbortError') break;
        if (e instanceof QuotaExhaustedError) {
          // Not a failure of these batches: leave them pending and stop the run for today.
          quotaStop = e;
          ctrl.abort();
          break;
        }
        failures++;
        void logError('generation', e);
        const msg = errorText(e);
        for (const batch of group) await setBatch(setId, batch.id, { status: 'failed', error: msg }).catch(() => {});
        log(setId, 'error', `${name}: ${msg}`);
        // Stop early on auth, plan (402) and full-disk errors: every other batch would fail the same way.
        if ((e instanceof ProviderError && (e.status === 401 || e.status === 402 || e.status === 403)) || isQuotaError(e)) ctrl.abort();
      } finally {
        update(setId, { current: (progress.get(setId)?.current ?? []).filter((c) => c !== name) });
      }
    }
  };
  // Keys with a per-minute limit run one request at a time.
  const concurrency = limited && session && limitsOf(session.key).rpm ? 1 : Math.max(1, settings.concurrency);
  await Promise.all(Array.from({ length: concurrency }, worker));

  // Up to AUTO_REPAIR_REQUESTS extra requests to fix questions whose key, explanation and calculation
  // disagree (those first), or whose answer gives itself away by its length.
  if (session && !quotaStop && !ctrl.signal.aborted) {
    const broken = ((await db.questions.bulkGet(producedIds)).filter(Boolean) as Question[])
      .filter(needsAutoRepair)
      .sort((a, b) => Number(onlyGiveaway(a)) - Number(onlyGiveaway(b)));
    const u = broken.length ? await keyUsage(session.key) : null;
    if (u && (u.remainingToday === null || u.remainingToday > 0)) {
      update(setId, { current: ['Memeriksa ulang soal'] });
      log(setId, 'info', `Memeriksa ulang ${broken.length} soal yang kuncinya tidak cocok atau pilihan jawabannya mudah ditebak…`);
      try {
        const fixed = await repairWith(session, broken, ctrl.signal, (i, o) => addUsage(setId, i, o), { maxRequests: AUTO_REPAIR_REQUESTS });
        log(setId, 'info', `${fixed} dari ${broken.length} soal berhasil diperbaiki.${fixed < broken.length ? ' Sisanya ditandai "perlu dicek".' : ''}`);
      } catch (e) {
        if ((e as Error).name !== 'AbortError') log(setId, 'info', `Perbaikan otomatis dilewati: ${(e as Error).message}`);
      }
    }
  }

  // Optional second opinion on the new questions, after any repair, from another model.
  const cc = settings.crossCheck;
  if (cc?.enabled && session && !quotaStop && !ctrl.signal.aborted) {
    const candidates = ((await db.questions.bulkGet(producedIds)).filter(Boolean) as Question[]).filter(isCrossCheckable);
    if (candidates.length) {
      update(setId, { current: ['Memeriksa silang'] });
      try {
        const checker = await openCheckerSession(cc, set.keyId);
        checker.onWait = session.onWait;
        log(setId, 'info', `Memeriksa silang ${candidates.length} soal dengan ${checker.cfg.model}…`);
        const r = await runCrossCheck(checker, candidates, ctrl.signal, (i, o) => addUsage(setId, i, o));
        log(
          setId,
          'info',
          `Pemeriksa silang: ${r.checked} soal diperiksa, ${r.mismatched} berbeda jawaban (ditandai "perlu dicek").` +
            (r.pending ? ` ${r.pending} soal belum diperiksa karena kuota habis; periksa nanti dari halaman set.` : ''),
        );
      } catch (e) {
        if ((e as Error).name !== 'AbortError') log(setId, 'info', `Pemeriksa silang dilewati: ${(e as Error).message}`);
      }
    }
  }

  controllers.delete(setId);
  const final = await db.sets.get(setId);
  const allDone = final?.batches.every((b) => b.status === 'done');
  await db.sets.update(setId, { status: allDone ? 'ready' : 'paused', updatedAt: Date.now() });
  update(setId, { running: false, current: [], waitUntil: undefined, waitReason: undefined });
  if (quotaStop) log(setId, 'error', `${(quotaStop as QuotaExhaustedError).message} Soal yang sudah jadi tetap tersimpan.`);
  else
    log(
      setId,
      failures ? 'error' : 'info',
      allDone ? 'Selesai.' : ctrl.signal.aborted ? 'Dihentikan. Klik Lanjutkan untuk meneruskan.' : `${failures} batch gagal. Klik Lanjutkan untuk mencoba lagi.`,
    );
}

export async function stopGeneration(setId: string) {
  controllers.get(setId)?.abort();
}

/** Rewrite one question in place (keeps id and position). */
export async function rewriteQuestion(q: Question, instruction: string, keyId?: string): Promise<Question> {
  const session = await openSession(keyId);
  const ctrl = new AbortController();
  const [nq] = await callAndParse(
    session,
    buildRewritePrompt(q, instruction),
    { subtest: q.subtest, items: [{ topic: q.topic, difficulty: q.difficulty }], setId: q.originSetId },
    ctrl.signal,
    async () => {},
  );
  if (!nq) throw new Error('AI tidak mengembalikan soal.');
  await loadMath();
  // A report stays until the learner withdraws it, also through a rewrite; the old rating no longer applies.
  const updated = validateQuestion({ ...nq, id: q.id, starred: q.starred, locked: q.locked, report: q.report, passage: q.passage, createdAt: q.createdAt, updatedAt: Date.now() });
  await db.questions.put(updated);
  return updated;
}

/** Generate `count` new questions modelled on `q` and insert them right after it. */
/** New questions like `q`, added after it in the set; `easier` asks for one difficulty step down. */
export async function moreLikeThis(setId: string, q: Question, count: number, keyId?: string, opts: { easier?: boolean } = {}): Promise<number> {
  let questions: Question[];
  const difficulty = opts.easier ? easier(q.difficulty) : q.difficulty;
  if (q.source === 'procedural') {
    // The same recipe and kinds of rule, with new settings and looks.
    const meta = q.figureMeta;
    questions = (await procedural()).generateProcedural(q.topic, difficulty, count, {
      recent: [...(meta ? [meta.signature] : []), ...(await recentFigural(q.topic))],
      ...(meta ? { archetypes: [meta.archetype] } : {}),
    });
  } else {
    const session = await openSession(keyId);
    // A question of an old topic gets new ones of the topic that now trains it.
    const items = Array.from({ length: count }, () => ({ topic: currentTopic(q.subtest, q.topic), difficulty }));
    const prompt = buildPrompt({
      subtest: q.subtest,
      items,
      avoid: [q.stem],
      instruction: isLegacyTopic(q.subtest, q.topic)
        ? `Soal contoh ini bertopik "${q.topic}", yang tidak ada lagi di kisi-kisi SKD terbaru. Buat soal bertopik "${currentTopic(q.subtest, q.topic)}" sesuai kisi-kisi terbaru${opts.easier ? ' yang lebih mudah' : ''}, dengan isi dan konteks berbeda: "${q.stem.slice(0, 600)}"`
        : `Semua soal meniru gaya dan jenis soal contoh ini${opts.easier ? ', tetapi lebih mudah' : ', dengan tingkat kesulitan yang sama'}, dengan isi, angka, dan konteks berbeda: "${q.stem.slice(0, 600)}"`,
    });
    const ctrl = new AbortController();
    questions = await callAndParse(session, prompt, { subtest: q.subtest, items, setId }, ctrl.signal, (i, o) => addUsage(setId, i, o));
  }
  const hashes = await knownHashes();
  await loadMath();
  const set = await db.sets.get(setId);
  const balance = keyBalancer(set ? (await getSetQuestions(set)).map(keyIndex) : []);
  const validated = questions.slice(0, count).map((x) => {
    const v = arranged(x, hashes, balance);
    hashes.add(v.hash);
    return v;
  });
  await appendToSet(setId, validated, q.id);
  return validated.length;
}
