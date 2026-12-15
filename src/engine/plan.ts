import { currentTopic, isLegacyTopic, PASSAGE_TOPIC, PROCEDURAL_TOPICS } from '../domain/blueprint';
import { isGraded } from '../domain/examPackage';
import { withModels } from '../domain/questionModels';
import { DEFAULT_PRICES, FALLBACK_PRICE } from '../providers/types';
import { familyPrice } from '../providers/models';
import { uid } from '../lib/id';
import type { BatchItem, Blueprint, Difficulty, KeyLimits, PlanBatch, Settings, Subtest } from '../domain/types';

const MIX: Difficulty[] = ['sedang', 'mudah', 'sedang', 'sulit', 'sedang', 'mudah', 'sulit', 'sedang', 'sedang', 'mudah'];

/**
 * Every question is HOTS (src/domain/prompts.ts). AI questions get that from the prompt at every
 * level; questions the app draws itself (figures, tables) have no prompt, and their "mudah" is a
 * single plain rule, so they are drawn at "sedang" at least, with more rules and larger steps.
 */
export const atLeastHots = (topic: string, level: Difficulty): Difficulty => (PROCEDURAL_TOPICS.has(topic) && level === 'mudah' ? 'sedang' : level);

export const isProcedural = (b: Pick<PlanBatch, 'items'>) => b.items.length > 0 && b.items.every((i) => PROCEDURAL_TOPICS.has(i.topic));

/** Questions per reading passage, and the most passage questions asked for in one request. */
export const PASSAGE_SIZE = 3;
const PASSAGE_BATCH = 9;

/** A batch written as reading passages with several questions each. A lone reading question stays a normal one. */
export const isPassageBatch = (b: Pick<PlanBatch, 'items'>) => b.items.length >= 2 && b.items.every((i) => i.topic === PASSAGE_TOPIC);

/** How a passage batch's questions are split over passages: 2 to 4 each, as even as possible (5 → 3 + 2). */
export const passageSizes = (count: number) => balancedSizes(count, PASSAGE_SIZE);

/** Split `n` items into the fewest chunks of at most `size`, with sizes as even as possible (30 by 20 → 15+15). */
export function balancedSizes(n: number, size: number): number[] {
  if (n <= 0) return [];
  const chunks = Math.ceil(n / Math.max(1, size));
  const base = Math.floor(n / chunks);
  return Array.from({ length: chunks }, (_, i) => base + (i < n % chunks ? 1 : 0));
}

/** Chunk items into batches: procedural topics alone (no AI), the rest mixed up to `batchSize`. */
export function chunkItems(subtest: Subtest, wanted: BatchItem[], batchSize: number, basedOn?: string[]): PlanBatch[] {
  const batches: PlanBatch[] = [];
  // New questions follow the newest SKD grid, whatever topic the request came with.
  const items = wanted.map((it) => (isLegacyTopic(subtest, it.topic) ? { ...it, topic: currentTopic(subtest, it.topic) } : it));
  const procedural = items.filter((i) => PROCEDURAL_TOPICS.has(i.topic));
  const groups = new Map<string, BatchItem[]>();
  for (const it of procedural) groups.set(`${it.topic}|${it.difficulty}`, [...(groups.get(`${it.topic}|${it.difficulty}`) ?? []), it]);
  for (const g of groups.values()) batches.push({ id: uid(), subtest, items: g, count: g.length, status: 'pending' });
  // Each question of a topic gets the next model in turn, unless it imitates an existing question.
  const modelled = basedOn ? items : withModels(subtest, items);
  // Keep each AI item paired with the question it imitates (variant sets) while splitting.
  const ai = modelled.flatMap((it, k) => (PROCEDURAL_TOPICS.has(it.topic) ? [] : [{ it, based: basedOn?.[k] }]));
  const reading = ai.filter((x) => x.it.topic === PASSAGE_TOPIC);
  const passages = reading.length >= 2 ? reading : [];
  const rest = ai.filter((x) => !passages.includes(x));
  const push = (list: typeof ai, size: number) => {
    let i = 0;
    for (const n of balancedSizes(list.length, size)) {
      const chunk = list.slice(i, i + n);
      batches.push({ id: uid(), subtest, items: chunk.map((x) => x.it), count: n, status: 'pending', ...(basedOn ? { basedOn: chunk.map((x) => x.based!) } : {}) });
      i += n;
    }
  };
  push(rest, batchSize);
  // Passages go in their own requests: their questions must come back together.
  push(passages, Math.min(PASSAGE_BATCH, batchSize));
  return batches;
}

/**
 * The topic of each of `count` questions. Without weights the topics simply take turns. With
 * weights each topic gets its share (largest remainder), still interleaved so a short set
 * covers as many topics as it can.
 */
export function topicSequence(topics: string[], count: number, weights?: Record<string, number>, random: () => number = Math.random): string[] {
  const w = topics.map((t) => Math.max(0, weights?.[t] ?? 1));
  const total = w.reduce((a, b) => a + b, 0);
  if (!weights || !total || w.every((x) => x === w[0])) return Array.from({ length: count }, (_, i) => topics[i % topics.length]);
  const exact = w.map((x) => (count * x) / total);
  const left = exact.map(Math.floor);
  // Topics with equal remainders take the spare questions in a random order, so a short set does
  // not always leave out the same topics.
  const byRemainder = exact.map((x, i) => ({ i, r: Math.round((x - Math.floor(x)) * 1e9), t: random() })).sort((a, b) => b.r - a.r || a.t - b.t);
  const spare = count - left.reduce((a, b) => a + b, 0);
  for (let k = 0; k < spare; k++) left[byRemainder[k].i]++;
  const out: string[] = [];
  while (out.length < count) {
    topics.forEach((t, i) => {
      if (left[i] > 0) {
        out.push(t);
        left[i]--;
      }
    });
  }
  return out;
}

/** Spread each section's questions over its topics and difficulties, then batch them. */
export function planBatches(blueprint: Blueprint, batchSize: number): PlanBatch[] {
  const batches: PlanBatch[] = [];
  for (const sec of blueprint.sections) {
    if (!sec.count || !sec.topics.length) continue;
    const sequence = topicSequence(sec.topics, sec.count, sec.weights);
    const items: BatchItem[] = Array.from({ length: sec.count }, (_, i) => {
      const topic = sequence[i];
      // Rotate the mix per topic round so a topic doesn't always get the same difficulty.
      const level = sec.difficulty === 'campuran' ? MIX[(i + Math.floor(i / sec.topics.length) * 3) % MIX.length] : sec.difficulty;
      return { topic, difficulty: atLeastHots(topic, level) };
    });
    batches.push(...chunkItems(sec.subtest, items, batchSize));
  }
  return batches;
}

/**
 * Take the next batch off the queue plus any other AI batches that still fit in
 * one request (`cap` questions in total), across sub-tests. On a free tier the
 * daily request count is the scarce resource, so a 30-question practice set is
 * one request instead of one per sub-test. `cap` 0 disables grouping.
 */
export function takeGroup(queue: PlanBatch[], cap: number): PlanBatch[] {
  const first = queue.shift();
  if (!first) return [];
  // Figural (no AI), reading passages and variants of existing questions each need their own prompt.
  const solo = (b: PlanBatch) => isProcedural(b) || isPassageBatch(b) || !!b.basedOn?.length;
  if (!cap || solo(first)) return [first];
  const group = [first];
  let n = first.count;
  for (let i = 0; i < queue.length;) {
    const b = queue[i];
    if (!solo(b) && n + b.count <= cap) {
      group.push(b);
      n += b.count;
      queue.splice(i, 1);
    } else i++;
  }
  return group;
}

/** How the pending batches will be sent: one entry per request (procedural batches need none). */
export function groupBatches(batches: PlanBatch[], cap: number): PlanBatch[][] {
  const queue = [...batches.filter(isProcedural), ...batches.filter((b) => !isProcedural(b))];
  const out: PlanBatch[][] = [];
  while (queue.length) out.push(takeGroup(queue, cap));
  return out;
}

/** Grouping only pays off when requests are rationed; paid keys keep parallel batches. */
export const groupCap = (limits: KeyLimits | undefined, perRequest: number) => (limits && (limits.rpm > 0 || limits.rpd > 0) ? perRequest : 0);

export function batchLabel(b: PlanBatch): string {
  const topics = [...new Set(b.items.map((i) => i.topic))];
  return `${b.subtest} · ${topics.length > 2 ? `${topics.slice(0, 2).join(', ')} +${topics.length - 2}` : topics.join(', ')} (${b.count})`;
}

/** Keyed sub-tests name each distractor's trap; graded ones explain every option's score, so their replies run longer still. */
export const OUT_PER_Q: Record<string, number> = { TWK: 500, TIU: 500, TKP: 650 };
const outPerQuestion = (s: Subtest) => OUT_PER_Q[s] ?? (isGraded(s) ? OUT_PER_Q.TKP : OUT_PER_Q.TWK);

/** USD per million input and output tokens for a model: the learner's own price first, then the known ones. */
export const priceFor = (model: string, settings: Pick<Settings, 'priceOverrides'>) =>
  settings.priceOverrides[model] ?? DEFAULT_PRICES[model] ?? familyPrice(model) ?? FALLBACK_PRICE;
const IN_PER_REQ = 1300;

export interface PlanEstimate {
  requests: number;
  freeQuestions: number;
  aiQuestions: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: [number, number];
  minutes: [number, number];
}

export function estimatePlan(
  batches: PlanBatch[],
  model: string,
  settings: Pick<Settings, 'concurrency' | 'priceOverrides'> & Partial<Pick<Settings, 'questionsPerRequest'>>,
  limits?: KeyLimits,
): PlanEstimate {
  const pending = batches.filter((b) => b.status !== 'done');
  const groups = groupBatches(pending, groupCap(limits, settings.questionsPerRequest ?? 30)).filter((g) => !isProcedural(g[0]));
  const ai = pending.filter((b) => !isProcedural(b));
  const aiQuestions = ai.reduce((n, b) => n + b.count, 0);
  // A request covering several sub-tests carries each one's instructions.
  const inputTokens = groups.reduce((n, g) => n + IN_PER_REQ + (new Set(g.map((b) => b.subtest)).size - 1) * 500, 0);
  const outputTokens = ai.reduce((n, b) => n + b.count * outPerQuestion(b.subtest), 0);
  const price = priceFor(model, settings);
  const cost = (inputTokens * price.input + outputTokens * price.output) / 1e6;
  // Rate-limited keys run one request at a time and may wait for the per-minute window.
  const conc = limits?.rpm ? 1 : Math.max(1, settings.concurrency);
  const perRequestSecs = groups.length ? outputTokens / 80 / groups.length : 0;
  const pacedSecs = limits?.rpm ? Math.max(perRequestSecs, 60 / limits.rpm) : perRequestSecs;
  const secs = (groups.length * pacedSecs) / conc;
  // Upper bound: reasoning models may spend 1-3x extra output on hidden thinking.
  return {
    requests: groups.length,
    freeQuestions: pending.filter(isProcedural).reduce((n, b) => n + b.count, 0),
    aiQuestions,
    inputTokens,
    outputTokens,
    costUsd: [cost, cost * 3],
    minutes: [secs / 60, (secs * 3) / 60],
  };
}
