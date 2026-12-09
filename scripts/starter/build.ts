/**
 * Builds the two ready-made SKD sets every new account gets (trial), from the hand-written
 * questions in scripts/starter/set{1,2}-*.json plus figural questions drawn by the app itself.
 * Every question goes through the same checks as an AI-written one; the build stops on any warning.
 *
 *   npx vitest run scripts/starter   (writes scripts/starter/out/skd-starter.cpnsbundle.json)
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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
 * Raise it whenever the questions change. Accounts that already have the sets get the new edition
 * beside the old one (src/auth/starter.ts), so its name has to tell them apart.
 */
const EDITION = 5;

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

function buildSet(k: 1 | 2): { name: string; blueprint: Blueprint; questions: Question[] } {
  const twk = read<Choice>(`set${k}-twk.json`).map((c) => choice('TWK', c));
  const tiuText = read<Choice>(`set${k}-tiu.json`).map((c) => choice('TIU', c));
  const tkp = read<Graded>(`set${k}-tkp.json`).map(graded);
  const fig = FIGURAL.flatMap(([topic, d]) => generateProcedural(topic, d, 1).map((q) => ({ ...q, id: `starter-${++n}`, createdAt: now, updatedAt: now })));
  // TIU in the order of the grid: reasoning, numbers, then pictures.
  const rank = (q: Question) => TOPICS.TIU.indexOf(q.topic);
  const tiu = [...tiuText, ...fig].sort((a, b) => rank(a) - rank(b));
  const questions = [...twk, ...tiu, ...tkp].map((q) => validateQuestion(q));
  const blueprint = buildPreset('full', DEFAULT_SETTINGS);
  // Topics as they appear in the set (TKP includes Anti Radikalisme, part of the current SKD grid).
  blueprint.sections = blueprint.sections.map((s) => ({ ...s, topics: [...new Set(questions.filter((q) => q.subtest === s.subtest).map((q) => q.topic))] }));
  return { name: `SKD Lengkap ${k}: Tryout Perdana${EDITION > 1 ? ` (Edisi ${EDITION})` : ''}`, blueprint, questions };
}

it('builds the starter bundle', async () => {
  await loadMath();
  const sets = ([1, 2] as const).map(buildSet);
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
  }
  const all = sets.flatMap((s) => s.questions);
  const dup = all.filter((q, i) => all.findIndex((x) => x.hash === q.hash) !== i);
  expect(dup.map((q) => q.stem.slice(0, 60))).toEqual([]);

  // One bundle per set (rows skd-trial-1 and skd-trial-2 in Supabase), so either can be replaced alone.
  mkdirSync(`${DIR}/out`, { recursive: true });
  sets.forEach((s, i) => {
    const bundle = toBundle(`Paket Trial SKD CPNS ${i + 1}`, [toShared(s.name, s.blueprint, s.questions)]);
    parseBundle(JSON.parse(JSON.stringify(bundle)));
    writeFileSync(`${DIR}/out/skd-starter-${i + 1}.cpnsbundle.json`, JSON.stringify(bundle));
  });
});
