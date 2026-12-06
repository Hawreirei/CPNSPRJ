/*
 * Kamus Rumus TIU (#47): the formulas and patterns TIU questions keep using, written and checked by
 * hand (never by AI). The entries live in src/data/kamusTiu.ts and load with the page; only this
 * list of topics is needed elsewhere, to link an explanation to the right part of the dictionary.
 */

/** TIU topics the dictionary covers, in the order it shows them. */
export const KAMUS_TOPICS = [
  'Deret Angka',
  'Aritmetika',
  'Pasangan Bernilai Sama',
  'Nilai Paling Mendekati',
  'Selisih Kuadrat & Aljabar',
  'Soal Cerita',
  'Pekerjaan & Kran',
  'Jarak, Waktu, Kecepatan',
  'Perbandingan Kuantitatif',
  'Silogisme',
  'Analogi Verbal',
  'Penalaran Analitis',
] as const;
export type KamusTopic = (typeof KAMUS_TOPICS)[number];

/** Reasoning topics: patterns and steps, no arithmetic. */
export const KAMUS_LOGIC: ReadonlySet<string> = new Set(['Silogisme', 'Analogi Verbal', 'Penalaran Analitis']);

export const hasKamus = (subtest: string, topic: string): topic is KamusTopic => subtest === 'TIU' && (KAMUS_TOPICS as readonly string[]).includes(topic);

export const kamusPath = (topic: KamusTopic) => `/kamus?topik=${encodeURIComponent(topic)}`;

export interface KamusEntry {
  id: string;
  topic: KamusTopic;
  title: string;
  /** Text with $...$ for math, shown with KaTeX. */
  formula: string;
  /** When to use it, or the trap to avoid. */
  note?: string;
  example: {
    question: string;
    solution: string;
    /** The example's arithmetic in mathjs syntax; a unit test checks it gives `answer`. Absent for logic. */
    expression?: string;
    answer?: number;
  };
}
