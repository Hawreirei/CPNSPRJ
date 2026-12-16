import type { Attempt, Difficulty, OptionLabel, Question } from './types';

/*
 * Tips & Trik TIU: for each TIU question type of the newest SKD grid, how to recognise it, the order
 * of work, the tricks that strike options out fast, the traps, and a time target. Written by hand
 * (never by AI) in src/data/trikTiu.ts, which loads with the page; only this small module is needed
 * elsewhere, to link to a topic or to read its target. See docs/proposal-tips-trik-tiu/.
 */

/** How fast a question type should go: the app's suggestion, not an official rule. */
export type Tempo = 'kilat' | 'sedang' | 'berat';

/** Target seconds per question of each tempo. */
export const TEMPO_DETIK: Record<Tempo, number> = { kilat: 35, sedang: 70, berat: 120 };

export const TEMPO_LABEL: Record<Tempo, string> = { kilat: 'Kilat', sedang: 'Sedang', berat: 'Berat' };

/** The page's question types, grouped as Kisi-kisi SKD groups TIU's abilities, in the grid's order. */
export const TRIK_GROUPS: [string, string[]][] = [
  ['Verbal', ['Silogisme', 'Penalaran Induktif', 'Penalaran Analitis']],
  [
    'Numerik',
    [
      'Aritmetika',
      'Pasangan Bernilai Sama',
      'Nilai Paling Mendekati',
      'Selisih Kuadrat & Aljabar',
      'Deret Angka',
      'Tabel Angka',
      'Perbandingan Kuantitatif',
      'Soal Cerita',
      'Pekerjaan & Kran',
      'Analisis Data',
    ],
  ],
  ['Figural', ['Analogi Figural', 'Deret Figural', 'Matriks Figural']],
];

export const TRIK_TOPICS: string[] = TRIK_GROUPS.flatMap(([, ts]) => ts);

/** The page's first view, before any question type. */
export const STRATEGI = 'Strategi umum';

/** Each type's tempo. Kept here, not with the page's data, so a report can read a target cheaply. */
export const TEMPO: Record<string, Tempo> = {
  Silogisme: 'kilat',
  'Penalaran Induktif': 'sedang',
  'Penalaran Analitis': 'berat',
  Aritmetika: 'kilat',
  'Pasangan Bernilai Sama': 'kilat',
  'Nilai Paling Mendekati': 'kilat',
  'Selisih Kuadrat & Aljabar': 'kilat',
  'Deret Angka': 'kilat',
  'Tabel Angka': 'sedang',
  'Perbandingan Kuantitatif': 'sedang',
  'Soal Cerita': 'berat',
  'Pekerjaan & Kran': 'sedang',
  'Analisis Data': 'berat',
  'Analogi Figural': 'sedang',
  'Deret Figural': 'sedang',
  'Matriks Figural': 'sedang',
};

export const hasTrik = (subtest: string, topic: string) => subtest === 'TIU' && TRIK_TOPICS.includes(topic);

/** Target seconds for a TIU question of this topic, if the page covers it. */
export const targetSeconds = (topic: string): number | undefined => (TEMPO[topic] ? TEMPO_DETIK[TEMPO[topic]] : undefined);

/** The page at one question type, or at Strategi umum. */
export const trikPath = (topic?: string) => (topic ? `/trik?topik=${encodeURIComponent(topic)}` : '/trik');

/** One way of working, timed: the long way or the quick one. */
export interface Cara {
  /** Text with **bold** and $...$ math. */
  langkah: string;
  /** Rough seconds it takes. */
  detik: number;
}

export interface Trik {
  id: string;
  title: string;
  /** The trick in a sentence or two. */
  inti: string;
  /** The usual way, for contrast. Absent when there is nothing to compare. */
  biasa?: Cara;
  /** The trick at work on an example. */
  cepat?: Cara;
  /** The example's arithmetic in mathjs syntax; a unit test checks each gives `answer`. */
  check?: { expression: string; answer: number }[];
}

/** A question to try on the page, written by hand. */
export interface CobaSoal {
  stem: string;
  /** Five options, A to E. */
  options: [string, string, string, string, string];
  answer: OptionLabel;
  /** Starts "Jawaban: X." and names the trick that solves it. */
  explanation: string;
  /** As in Question: what mathjs checks the key against. */
  mathExpression?: string;
  difficulty: Difficulty;
}

export interface TrikTopik {
  /** As in TOPICS.TIU. */
  topic: string;
  /** Sub-material of the grid, as Kisi-kisi SKD names it. */
  materi: string;
  kenali: { teks: string; frasa: string[] };
  urutan: string[];
  trik: Trik[];
  jebakan: string[];
  /**
   * A question to try. Absent for the types the app draws itself (pictures, number tables, data):
   * the page draws a new one with the Lab Pola generators instead.
   */
  coba?: CobaSoal;
  /** Lab Pola recipes (FIGURAL_RECIPES ids) that train the type. */
  lab?: string[];
}

const LABELS: OptionLabel[] = ['A', 'B', 'C', 'D', 'E'];

/** A hand-written try-it question as a Question, so the app's views and validators take it as is. */
export function cobaQuestion(t: Pick<TrikTopik, 'topic' | 'coba'>): Question | undefined {
  const c = t.coba;
  if (!c) return undefined;
  return {
    id: `trik-${t.topic}`,
    subtest: 'TIU',
    topic: t.topic,
    difficulty: c.difficulty,
    stem: c.stem,
    options: c.options.map((text, i) => ({ label: LABELS[i], text, score: LABELS[i] === c.answer ? 5 : 0 })),
    answer: c.answer,
    explanation: c.explanation,
    mathExpression: c.mathExpression,
    flags: [],
    locked: false,
    starred: false,
    hash: `trik-${t.topic}`,
    source: 'manual',
    createdAt: 0,
    updatedAt: 0,
  };
}

/* ------------------------------------------------------------------ Elsewhere in the app (Fase 2) */

/** The page's data, loaded once and only when a view needs it (it is too big for the first download). */
let data: Promise<typeof import('../data/trikTiu')> | undefined;
export const loadTrikTiu = () => (data ??= import('../data/trikTiu'));

/** "2 menit 10 detik", "45 detik". */
export function fmtDurasi(ms: number): string {
  const s = Math.max(1, Math.round(ms / 1000));
  if (s < 60) return `${s} detik`;
  const m = Math.floor(s / 60);
  return s % 60 ? `${m} menit ${s % 60} detik` : `${m} menit`;
}

export interface TrikNudge {
  topic: string;
  /** Target seconds for the topic. */
  target: number;
  wrong: boolean;
  slow: boolean;
  timeMs?: number;
}

/**
 * Whether a question's explanation should offer the topic's quick trick: a TIU type the page covers,
 * answered wrong, slower than its target, or not answered here at all (the bank, the notebook list).
 * A right answer within the target, or a right one with no time to judge, needs no nudge.
 */
export function trikNudge(q: Pick<Question, 'subtest' | 'topic'>, opts: { correct?: boolean; timeMs?: number } = {}): TrikNudge | undefined {
  if (!hasTrik(q.subtest, q.topic)) return undefined;
  const target = TEMPO_DETIK[TEMPO[q.topic]];
  const timeMs = opts.timeMs && opts.timeMs > 0 ? opts.timeMs : undefined;
  const slow = !!timeMs && timeMs > target * 1000;
  const wrong = opts.correct === false;
  if (opts.correct === true && !slow) return undefined;
  return { topic: q.topic, target, wrong, slow, timeMs };
}

/** The sentence under the trick: how long the learner took against the target. */
export function nudgeLine(n: TrikNudge): string {
  if (n.slow && !n.wrong) return `Jawaban tepat, tetapi memakai ${fmtDurasi(n.timeMs!)}; target tipe ini ${n.target} detik.`;
  if (n.slow) return `Anda memakai ${fmtDurasi(n.timeMs!)}; target tipe ini ${n.target} detik.`;
  return `Target tipe ini ${n.target} detik per soal.`;
}

/** The trick an explanation shows: the type's first, which the page puts first because it works most often. */
export const headline = (t: TrikTopik): Trik => t.trik[0];

const plain = (s: string) => s.replace(/\*\*/g, '');

/** The written tricks of a type, for the tutor's "Beri trik cepat", so it explains the page's tricks rather than invent its own. */
export function trikForTutor(t: TrikTopik): string {
  const lines = [`Urutan kerja: ${t.urutan.join(' → ')}.`];
  t.trik.forEach((x, i) => lines.push(`Trik ${i + 1}, "${x.title}": ${plain(x.inti)}${x.cepat ? ` Contoh: ${plain(x.cepat.langkah)}` : ''}`));
  lines.push(`Jebakan: ${t.jebakan.map(plain).join(' ')}`);
  lines.push(`Target waktu: ${TEMPO_DETIK[TEMPO[t.topic]]} detik per soal.`);
  return lines.join('\n');
}

export interface TempoRow {
  topic: string;
  total: number;
  correct: number;
  avgMs: number;
  /** Target seconds. */
  target: number;
  over: boolean;
}

/** TIU types of an attempt with their average time against the target, the slowest against its target first. */
export function tempoRows(stats: { subtest: string; topic: string; total: number; wrong: number; avgMs: number }[]): TempoRow[] {
  return stats
    .filter((s) => hasTrik(s.subtest, s.topic) && s.avgMs > 0)
    .map((s) => {
      const target = TEMPO_DETIK[TEMPO[s.topic]];
      return { topic: s.topic, total: s.total, correct: s.total - s.wrong, avgMs: s.avgMs, target, over: s.avgMs > target * 1000 };
    })
    .sort((a, b) => b.avgMs / b.target - a.avgMs / a.target);
}

/* ------------------------------------------------------------------ Drill Kilat (Fase 3) */

/** Questions in a Drill Kilat. */
export const DRILL_SIZE = 5;

/** The Drill Kilat page, at one type. */
export const drillPath = (topic?: string) => (topic ? `/drill?topik=${encodeURIComponent(topic)}` : '/drill');

export interface DrillSummary {
  topic: string;
  target: number;
  total: number;
  correct: number;
  /** Average over answered questions; 0 when none was answered. */
  avgMs: number;
  /** Answered within the target. */
  inTime: number;
  perQuestion: { index: number; ms: number; answered: boolean; correct: boolean; over: boolean }[];
}

/** A finished drill at a glance: right answers, average time against the target, and each question's time. */
export function drillSummary(
  a: Pick<Attempt, 'drill' | 'answers' | 'timeSpent'>,
  questions: Question[],
  isRight: (q: Question, answer: OptionLabel) => boolean,
): DrillSummary | undefined {
  if (!a.drill) return undefined;
  const target = a.drill.targetSeconds;
  const perQuestion = questions.map((q, index) => {
    const answer = a.answers[q.id];
    const ms = a.timeSpent[q.id] ?? 0;
    return { index, ms, answered: !!answer, correct: !!answer && isRight(q, answer), over: ms > target * 1000 };
  });
  const answered = perQuestion.filter((p) => p.answered);
  return {
    topic: a.drill.topic,
    target,
    total: questions.length,
    correct: perQuestion.filter((p) => p.correct).length,
    avgMs: answered.length ? answered.reduce((n, p) => n + p.ms, 0) / answered.length : 0,
    inTime: answered.filter((p) => !p.over).length,
    perQuestion,
  };
}
