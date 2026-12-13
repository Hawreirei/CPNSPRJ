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
  'Penalaran Induktif',
  'Analogi Verbal',
  'Penalaran Analitis',
] as const;
export type KamusTopic = (typeof KAMUS_TOPICS)[number];

/** Reasoning topics: patterns and steps, no arithmetic. */
export const KAMUS_LOGIC: ReadonlySet<string> = new Set(['Silogisme', 'Penalaran Induktif', 'Analogi Verbal', 'Penalaran Analitis']);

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
  /** What the note is, shown as its label: how to recognise the pattern, a trap, or a shortcut. Default "Ingat". */
  noteKind?: 'ciri' | 'jebakan' | 'trik';
  /**
   * The formula on its own, line by line, for the formula board: TeX without $ and an optional label
   * ("Suku ke-n"). `formula` stays the full sentence, for search and for entries without it.
   */
  rumus?: { label?: string; tex: string }[];
  /** A short line under the formulas, with $...$ for math: what the letters mean, or when it holds. */
  keterangan?: string;
  /** Reasoning patterns: the premises above a line and the conclusion below; `keliru` marks a fallacy. */
  pola?: { premis: string[]; jadi: string; keliru?: string }[];
  /** A sample series with its differences, drawn as a diagram. Never the example's own numbers. */
  deret?: { suku: number[]; selisih?: string[][]; loncat?: boolean };
  example: {
    question: string;
    solution: string;
    /** The example's arithmetic in mathjs syntax; a unit test checks it gives `answer`. Absent for logic. */
    expression?: string;
    answer?: number;
  };
}
