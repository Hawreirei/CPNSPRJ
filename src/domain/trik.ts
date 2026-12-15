import type { Difficulty, OptionLabel, Question } from './types';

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
