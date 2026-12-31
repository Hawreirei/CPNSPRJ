/**
 * Builds the 21 ready-made SKD sets from the hand-written questions in scripts/starter/set{k}-*.json
 * plus figural questions drawn by the app itself: sets 1–2 for every account (trial), sets 3–21 for
 * subscribers only (a trial account sees them locked). Every question goes through the same checks as
 * an AI-written one; the build stops on any warning.
 *
 * The questions of sets 3–21 are not in this public repository: pull them first with
 * `node scripts/starter/premium.mjs pull`, and push them back after changing them. Sets whose files
 * are missing are skipped.
 *
 *   npx vitest run --config scripts/starter/vitest.config.ts
 *
 * Every set is checked, but only the bundles whose file is not in scripts/starter/out yet are written,
 * because the figural questions are drawn anew each time and a published bundle must not change by
 * accident. To rebuild published sets on purpose, name them: SETS=1,2 npx vitest run --config ….
 * Then upload each file to its row in Supabase (skd-trial-k, access 'all'; skd-premium-k, access 'paid').
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { generateProcedural } from '../../src/domain/procedural';
import { parseBundle, toBundle, toShared } from '../../src/domain/share';
import { loadMath, validateQuestion } from '../../src/domain/validators';
import { buildPreset, DEFAULT_SETTINGS, TOPICS } from '../../src/domain/blueprint';
import { hashText } from '../../src/lib/id';
import type { Blueprint, Difficulty, OptionLabel, Question, Subtest } from '../../src/domain/types';

const LABELS: OptionLabel[] = ['A', 'B', 'C', 'D', 'E'];
const DIR = 'scripts/starter';
/**
 * The edition of each set (1 when absent). Raise a set's number whenever its questions change.
 * Accounts that already have the set get the new edition's questions in the same set, renamed
 * (src/auth/starter.ts), so the name shows which edition a learner has and which one past attempts
 * were taken on. Sets 3–6 were rewritten as harder sets in edition 2; in edition 8 of set 2, 4 of 5, 3
 * of 9 and 2 of 13 and 14 the TKP options were rewritten to be about as long as each other. The TWK
 * recall questions became cases in 1.40.0 (UUD 1945 and NKRI, every set but 10, 19 and 21) and in
 * 1.41.0 (the rest, every set).
 */
const EDITION: Partial<Record<SetNo, number>> = {
  1: 9,
  2: 10,
  3: 6,
  4: 5,
  5: 6,
  6: 6,
  7: 4,
  8: 4,
  9: 6,
  10: 3,
  11: 3,
  12: 3,
  13: 4,
  14: 5,
  15: 4,
  16: 3,
  17: 4,
  18: 3,
  19: 3,
  20: 3,
  21: 2,
};
const SETS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21] as const;
const TRIAL = 2;
type SetNo = (typeof SETS)[number];
/** Sets whose drawn questions (pictures and tables) are all of the hardest level: 11–21 were written hard from the start. */
const HARD: SetNo[] = [1, 2, 3, 4, 5, 6, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
const ONLY = process.env.SETS?.split(',').map(Number);
const outFile = (k: SetNo) => `${DIR}/out/${k <= TRIAL ? 'skd-starter' : 'skd-premium'}-${k}.cpnsbundle.json`;

/** Hand-written choice question (TWK, TIU). */
interface Choice {
  t: string;
  d: Difficulty;
  q: string;
  o: string[];
  a: OptionLabel;
  e: string;
  r?: string;
  m?: string;
  /** Options in a fixed order (kecukupan data), never shuffled. */
  f?: boolean;
}
/** Hand-written TKP question: each option with its score 1–5. */
interface Graded {
  t: string;
  d: Difficulty;
  q: string;
  o: [string, number][];
  e: string;
}

/** Drawn by the app: the picture questions of the grid (4 analogi, 4 serial, 3 matriks), one number table and one data table. */
const FIGURAL: [string, Difficulty][] = [
  ['Tabel Angka', 'sedang'],
  ['Analisis Data', 'sedang'],
  ['Analogi Figural', 'mudah'],
  ['Analogi Figural', 'sedang'],
  ['Analogi Figural', 'sulit'],
  ['Analogi Figural', 'sulit'],
  ['Deret Figural', 'mudah'],
  ['Deret Figural', 'sedang'],
  ['Deret Figural', 'sedang'],
  ['Deret Figural', 'sulit'],
  ['Matriks Figural', 'mudah'],
  ['Matriks Figural', 'sedang'],
  ['Matriks Figural', 'sulit'],
];

let n = 0;
const now = Date.UTC(2026, 11, 9);
const base = (subtest: Subtest, topic: string, difficulty: Difficulty, stem: string) => ({
  id: `starter-${++n}`,
  subtest,
  topic,
  difficulty,
  stem,
  flags: [],
  locked: false,
  starred: false,
  hash: hashText(stem),
  source: 'manual' as const,
  createdAt: now,
  updatedAt: now,
});

/** Options already in a natural order (numbers, years, articles) stay as written, so the order gives nothing away. */
const ordered = (o: string[]) => o.every((x, i) => i === 0 || o[i - 1].localeCompare(x, 'id', { numeric: true }) <= 0);
/** Where the next key goes, per sub-test: A to E in turn, so every letter is the key equally often. */
const slot: Record<string, number> = {};

/** The options with the key moved to `at`; the wrong ones keep their written order. */
function place(o: string[], key: number, at: number): string[] {
  const rest = o.filter((_, i) => i !== key);
  return [...rest.slice(0, at), o[key], ...rest.slice(at)];
}

function choice(subtest: 'TWK' | 'TIU', c: Choice): Question {
  if (c.o.length !== 5) throw new Error(`${c.q}: perlu 5 opsi`);
  if (/\b(opsi|pilihan) [A-E]\b/.test(c.e)) throw new Error(`${c.q}: pembahasan menyebut huruf opsi`);
  const key = LABELS.indexOf(c.a);
  let options = c.o;
  let answer = c.a;
  if (!c.m && !c.f && !ordered(c.o)) {
    const at = (slot[subtest] = (slot[subtest] ?? -1) + 1) % 5;
    options = place(c.o, key, at);
    answer = LABELS[at];
  }
  const explanation = `${c.e} Jawaban: ${answer}.`;
  return {
    ...base(subtest, c.t, c.d, c.q),
    options: options.map((text, i) => ({ label: LABELS[i], text, score: LABELS[i] === answer ? 5 : 0 })),
    answer,
    explanation,
    ...(c.r ? { reference: c.r } : {}),
    ...(c.m ? { mathExpression: c.m } : {}),
  };
}

function graded(g: Graded): Question {
  if (g.o.length !== 5) throw new Error(`${g.q}: perlu 5 opsi`);
  return {
    ...base('TKP', g.t, g.d, g.q),
    // Written best-first or worst-first; mixed by a hash of their text so the order says nothing about the score.
    options: [...g.o].sort((a, b) => hashText(a[0]).localeCompare(hashText(b[0]))).map(([text, score], i) => ({ label: LABELS[i], text, score })),
    explanation: g.e,
  };
}

const read = <T>(file: string): T[] => JSON.parse(readFileSync(`${DIR}/${file}`, 'utf8')) as T[];

function buildSet(k: SetNo): { name: string; blueprint: Blueprint; questions: Question[] } {
  const twk = read<Choice>(`set${k}-twk.json`).map((c) => choice('TWK', c));
  const tiuText = read<Choice>(`set${k}-tiu.json`).map((c) => choice('TIU', c));
  const tkp = read<Graded>(`set${k}-tkp.json`).map(graded);
  const fig = FIGURAL.flatMap(([topic, d]) =>
    generateProcedural(topic, HARD.includes(k) ? 'sulit' : d, 1).map((q) => ({ ...q, id: `starter-${++n}`, createdAt: now, updatedAt: now })),
  );
  // TIU in the order of the grid: reasoning, numbers, then pictures.
  const rank = (q: Question) => TOPICS.TIU.indexOf(q.topic);
  const tiu = [...tiuText, ...fig].sort((a, b) => rank(a) - rank(b));
  const questions = [...twk, ...tiu, ...tkp].map((q) => validateQuestion(q));
  const blueprint = buildPreset('full', DEFAULT_SETTINGS);
  // Topics as they appear in the set (TKP includes Anti Radikalisme, part of the current SKD grid).
  blueprint.sections = blueprint.sections.map((s) => ({ ...s, topics: [...new Set(questions.filter((q) => q.subtest === s.subtest).map((q) => q.topic))] }));
  const [kind, edition] = [k <= TRIAL ? 'Tryout Perdana' : 'Tryout Premium', EDITION[k] ?? 1];
  return { name: `SKD Lengkap ${k}: ${kind}${edition > 1 ? ` (Edisi ${edition})` : ''}`, blueprint, questions };
}

it('builds the starter bundle', async () => {
  await loadMath();
  const present = SETS.filter((k) => existsSync(`${DIR}/set${k}-twk.json`));
  const sets = present.map(buildSet);
  for (const s of sets) {
    const count = (sub: Subtest) => s.questions.filter((q) => q.subtest === sub).length;
    expect([count('TWK'), count('TIU'), count('TKP')], s.name).toEqual([30, 35, 45]);
    const warned = s.questions.filter((q) => q.flags.some((f) => f.severity === 'warn' || f.kind === 'math-corrected'));
    expect(
      warned.map((q) => `${q.subtest} ${q.topic}: ${q.stem.slice(0, 60)} → ${q.flags.map((f) => f.message).join(' | ')}`),
      s.name,
    ).toEqual([]);
    // The best TKP option is the longest in at most a quarter of the questions, so its length is no hint.
    const tkpQs = s.questions.filter((q) => q.subtest === 'TKP');
    const bestLongest = tkpQs.filter((q) => {
      const best = q.options.reduce((a, b) => (b.score > a.score ? b : a));
      return q.options.every((o) => o === best || o.text.length < best.text.length);
    });
    expect(bestLongest.length, `${s.name}: TKP best option is the longest`).toBeLessThanOrEqual(tkpQs.length / 4);
    // Nor does any other length rank: always picking the n-th longest option scores 3.7 on average at most.
    const byLength = tkpQs.map((q) => [...q.options].sort((a, b) => b.text.length - a.text.length).map((o) => o.score));
    const rankMeans = [0, 1, 2, 3, 4].map((r) => byLength.reduce((sum, scores) => sum + scores[r], 0) / byLength.length);
    expect(Math.max(...rankMeans), `${s.name}: TKP score by option length ${rankMeans.map((m) => m.toFixed(2))}`).toBeLessThanOrEqual(3.7);
  }
  // In TWK and TIU text questions no length rank (longest, second longest, …) holds the key in over 2/5 of them.
  for (const k of present) {
    const worded = [...read<Choice>(`set${k}-twk.json`), ...read<Choice>(`set${k}-tiu.json`)].filter((c) => !c.m && !c.f);
    const keyRank = worded.map((c) => {
      const key = c.o[LABELS.indexOf(c.a)];
      return c.o.filter((o) => o.length > key.length).length;
    });
    const perRank = [0, 1, 2, 3, 4].map((r) => keyRank.filter((x) => x === r).length);
    expect(Math.max(...perRank), `set ${k}: key by length rank ${perRank}`).toBeLessThanOrEqual((worded.length * 2) / 5);
  }
  const all = sets.flatMap((s) => s.questions);
  const dup = all.filter((q, i) => all.findIndex((x) => x.hash === q.hash) !== i);
  expect(dup.map((q) => q.stem.slice(0, 60))).toEqual([]);

  // One bundle per set (one row each in Supabase), so any of them can be replaced alone.
  mkdirSync(`${DIR}/out`, { recursive: true });
  sets.forEach((s, i) => {
    const k = present[i];
    const bundle = toBundle(`Paket ${k <= TRIAL ? 'Trial' : 'Premium'} SKD CPNS ${k}`, [toShared(s.name, s.blueprint, s.questions)]);
    parseBundle(JSON.parse(JSON.stringify(bundle)));
    if (ONLY ? ONLY.includes(k) : !existsSync(outFile(k))) writeFileSync(outFile(k), JSON.stringify(bundle));
  });
});
