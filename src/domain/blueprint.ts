import { SUBTESTS } from './types';
import type { Blueprint, Difficulty, DifficultyChoice, ExamNumbers, KisiProfile, KisiTopic, Settings, Subtest } from './types';
import { isSkd, packageOf, SKD_CPNS, specOf, type ExamPackage } from './examPackage';

/**
 * The built-in topics for new SKD questions, following the newest SKD grid (src/data/materiSkd.ts):
 * TWK's five sub-materials with the four national consensuses as their own topics, TIU's ten
 * sub-materials (syllogism, inductive and analytical reasoning; arithmetic, number series,
 * quantitative comparison, word problems; figural analogy, series and matrix) and TKP's six
 * aspects. The numeric sub-materials have topics for the question models of recent TIU papers
 * (equal pairs, nearest value, difference of squares, work and taps), and number tables count as
 * number patterns, data tables as word problems. Questions in the bank with other topics stay
 * valid; new ones are made for the topic in LEGACY_TOPICS.
 */
export const TOPICS: Record<Subtest, string[]> = {
  TWK: ['Nasionalisme', 'Bela Negara', 'Integritas', 'Pancasila', 'UUD 1945', 'NKRI', 'Bhinneka Tunggal Ika', 'Bahasa Indonesia'],
  TIU: [
    'Silogisme',
    'Penalaran Induktif',
    'Penalaran Analitis',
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
    'Analogi Figural',
    'Deret Figural',
    'Matriks Figural',
  ],
  TKP: ['Pelayanan Publik', 'Profesionalisme', 'Jejaring Kerja', 'Sosial Budaya', 'Teknologi Informasi & Komunikasi', 'Anti Radikalisme'],
};

/**
 * Questions per topic in a full set (30, 35 and 45), after the grid's count per sub-material:
 * a sub-material with several topics shares its count among them. TKP's counts add up to 46
 * in the grid, so its 45 questions are spread by these shares.
 */
export const TOPIC_WEIGHTS: Record<Subtest, Record<string, number>> = {
  TWK: { Nasionalisme: 6, 'Bela Negara': 5, Integritas: 6, Pancasila: 2, 'UUD 1945': 2, NKRI: 2, 'Bhinneka Tunggal Ika': 2, 'Bahasa Indonesia': 5 },
  TIU: {
    Silogisme: 3,
    'Penalaran Induktif': 3,
    'Penalaran Analitis': 3,
    Aritmetika: 1,
    'Pasangan Bernilai Sama': 1,
    'Nilai Paling Mendekati': 1,
    'Selisih Kuadrat & Aljabar': 1,
    'Deret Angka': 3,
    'Tabel Angka': 1,
    'Perbandingan Kuantitatif': 4,
    'Soal Cerita': 1,
    'Pekerjaan & Kran': 1,
    'Analisis Data': 1,
    'Analogi Figural': 4,
    'Deret Figural': 4,
    'Matriks Figural': 3,
  },
  TKP: { 'Pelayanan Publik': 8, Profesionalisme: 8, 'Jejaring Kerja': 8, 'Sosial Budaya': 7, 'Teknologi Informasi & Komunikasi': 8, 'Anti Radikalisme': 7 },
};

/**
 * Topics the app made before the newest SKD grid, and the current topic that now trains what they
 * did. New questions are never made for an old topic: a variant set, a retry set or "more like
 * this" of an old question asks for the current one instead. Questions already in the bank keep
 * their topic, and Lab Pola still draws the old figural ones.
 */
export const LEGACY_TOPICS: Partial<Record<Subtest, Record<string, string>>> = {
  TWK: { 'Sejarah Indonesia': 'Nasionalisme', 'Pilar Negara': 'Pancasila' },
  TIU: {
    Sinonim: 'Penalaran Induktif',
    Antonim: 'Penalaran Induktif',
    'Analogi Verbal': 'Penalaran Induktif',
    'Pemahaman Bacaan': 'Penalaran Induktif',
    'Jarak, Waktu, Kecepatan': 'Soal Cerita',
    'Transformasi Figural': 'Analogi Figural',
    'Figural Berbeda': 'Analogi Figural',
    'Gabungan Gambar': 'Analogi Figural',
    'Ruang dan Kubus': 'Deret Figural',
  },
  TKP: {
    'Integritas Diri': 'Profesionalisme',
    'Semangat Berprestasi': 'Profesionalisme',
    'Kreativitas & Inovasi': 'Profesionalisme',
    'Pengendalian Diri': 'Profesionalisme',
    'Orientasi pada Orang Lain': 'Pelayanan Publik',
  },
};
export const isLegacyTopic = (subtest: Subtest, topic: string) => !!LEGACY_TOPICS[subtest]?.[topic];
/** The topic new questions are made for: the current one for an old topic, else the topic itself. */
export const currentTopic = (subtest: Subtest, topic: string): string => LEGACY_TOPICS[subtest]?.[topic] ?? topic;

/** Topics generated in-app (no AI cost, always verifiable): figural, and data analysis from tables and charts. */
export const PROCEDURAL_TOPICS = new Set([
  'Deret Figural',
  'Analogi Figural',
  'Matriks Figural',
  'Transformasi Figural',
  'Figural Berbeda',
  'Ruang dan Kubus',
  'Gabungan Gambar',
  'Tabel Angka',
  'Analisis Data',
]);
/** Reading comprehension: two or more of these in a section are written as passages with several questions each. */
export const PASSAGE_TOPIC = 'Pemahaman Bacaan';
/** Asks how two quantities P and Q compare; its "mathExpression" is P - Q. */
export const QUANT_COMPARISON = 'Perbandingan Kuantitatif';
/** Options are equations ("26 × 36 = 24 × 39") of which one holds, or products equal to the stem's quantity. */
export const EQUAL_PAIRS = 'Pasangan Bernilai Sama';
/** Estimation: "mathExpression" is the exact value and the key is the option nearest to it. */
export const NEAREST_VALUE = 'Nilai Paling Mendekati';
/** Topics whose answers are checked with mathjs. */
export const NUMERIC_TOPICS = new Set([
  'Aritmetika',
  EQUAL_PAIRS,
  NEAREST_VALUE,
  'Selisih Kuadrat & Aljabar',
  'Deret Angka',
  'Soal Cerita',
  'Pekerjaan & Kran',
  'Jarak, Waktu, Kecepatan',
  QUANT_COMPARISON,
]);

export const SUBTEST_NAMES = Object.fromEntries(SKD_CPNS.subtests.map((s) => [s.id, s.name])) as Record<Subtest, string>;

/** Preset reflects the commonly used SKD structure; every number is editable in Settings. */
export const DEFAULT_SETTINGS: Settings = {
  passing: { TWK: 65, TIU: 80, TKP: 166 },
  counts: { TWK: 30, TIU: 35, TKP: 45 },
  durationMinutes: 100,
  questionsPerRequest: 30,
  concurrency: 1,
  reviewDailyLimit: 20,
  brandName: '',
  priceOverrides: {},
};

/* ------------------------------------------------------- syllabus profiles */

export const BUILTIN_ID = 'bawaan';

/** The app's own topics, with the grid's share of each. */
export const BUILTIN_PROFILE: KisiProfile = {
  version: 1,
  id: BUILTIN_ID,
  name: 'Bawaan aplikasi',
  topics: Object.fromEntries(SUBTESTS.map((s) => [s, TOPICS[s].map((name) => ({ name, weight: TOPIC_WEIGHTS[s][name] }))])) as Record<Subtest, KisiTopic[]>,
  exam: { counts: DEFAULT_SETTINGS.counts, passing: DEFAULT_SETTINGS.passing, durationMinutes: DEFAULT_SETTINGS.durationMinutes },
};

/** Profiles that come with the app and cannot be edited or removed. */
export const BUILTIN_PROFILES: KisiProfile[] = [BUILTIN_PROFILE];
export const isBuiltinProfile = (id: string) => BUILTIN_PROFILES.some((p) => p.id === id);

export function allProfiles(settings: Pick<Settings, 'kisi'>): KisiProfile[] {
  return [...BUILTIN_PROFILES, ...(settings.kisi?.custom ?? [])];
}

export function activeProfile(settings: Pick<Settings, 'kisi'>): KisiProfile {
  const id = settings.kisi?.activeId;
  return allProfiles(settings).find((p) => p.id === id) ?? BUILTIN_PROFILE;
}

/** Topics offered for new questions in a sub-test. Existing questions may carry others; they stay valid. */
export function topicsFor(settings: Pick<Settings, 'kisi'>, s: Subtest): string[] {
  // Syllabus profiles are about SKD; other packages carry their topics in the package file.
  if (!isSkd(packageOf(s))) return specOf(s).topics ?? [];
  return activeProfile(settings).topics[s]?.map((t) => t.name) ?? [];
}

/** Per-topic shares, or undefined when the profile spreads questions evenly. */
export function weightsFor(settings: Pick<Settings, 'kisi'>, s: Subtest): Record<string, number> | undefined {
  const topics = isSkd(packageOf(s)) ? activeProfile(settings).topics[s] : undefined;
  if (!topics || topics.every((t) => (t.weight ?? 1) === 1)) return undefined;
  return Object.fromEntries(topics.map((t) => [t.name, t.weight ?? 1]));
}

export const examNumbersOf = (s: Pick<Settings, 'counts' | 'passing' | 'durationMinutes'>): ExamNumbers => ({
  counts: { ...s.counts },
  passing: { ...s.passing },
  durationMinutes: s.durationMinutes,
});

/** One step easier, for "similar but easier" questions. */
export const easier = (d: Difficulty): Difficulty => (d === 'sulit' ? 'sedang' : 'mudah');

export type PresetId = 'full' | 'twk' | 'tiu' | 'tkp' | 'mini';

export const PRESETS: { id: PresetId; name: string; description: string }[] = [
  { id: 'mini', name: 'Latihan Singkat', description: '10 soal tiap bagian (TWK, TIU, TKP). Cocok untuk mencoba.' },
  { id: 'full', name: 'SKD Lengkap', description: 'Seperti ujian sungguhan: TWK, TIU, dan TKP.' },
  { id: 'twk', name: 'TWK saja', description: 'Wawasan kebangsaan: nasionalisme, bela negara, integritas, 4 konsensus, bahasa.' },
  { id: 'tiu', name: 'TIU saja', description: 'Kemampuan verbal, hitungan, logika, dan gambar.' },
  { id: 'tkp', name: 'TKP saja', description: 'Sikap dan perilaku dalam situasi kerja.' },
];

export function buildPreset(id: PresetId, settings: Settings, difficulty: DifficultyChoice = 'campuran'): Blueprint {
  const all = (s: Subtest, count: number) => {
    const weights = weightsFor(settings, s);
    return { subtest: s, count, topics: topicsFor(settings, s), difficulty, ...(weights ? { weights } : {}) };
  };
  const c = settings.counts;
  const sections = {
    full: [all('TWK', c.TWK), all('TIU', c.TIU), all('TKP', c.TKP)],
    mini: [all('TWK', 10), all('TIU', 10), all('TKP', 10)],
    twk: [all('TWK', c.TWK)],
    tiu: [all('TIU', c.TIU)],
    tkp: [all('TKP', c.TKP)],
  }[id];
  const total = sections.reduce((n, s) => n + s.count, 0);
  const fullTotal = c.TWK + c.TIU + c.TKP;
  const duration = id === 'full' ? settings.durationMinutes : Math.max(10, Math.round((settings.durationMinutes * total) / fullTotal));
  return { sections, durationMinutes: duration, passing: { ...settings.passing } };
}

/**
 * A set for an imported exam package: "mini" takes up to 10 questions per sub-test, "full" the
 * package's numbers. Sub-tests about the learner's job get that job title as their one topic.
 */
export function buildPackagePreset(pkg: ExamPackage, size: 'mini' | 'full', difficulty: DifficultyChoice = 'campuran', jobTitle = ''): Blueprint {
  const job = jobTitle.trim();
  const sections = pkg.subtests.map((s) => ({
    subtest: s.id,
    count: size === 'full' ? (s.count ?? 10) : Math.min(10, s.count ?? 10),
    topics: s.fromJobTitle ? (job ? [job] : []) : [...(s.topics ?? [])],
    difficulty,
  }));
  const total = sections.reduce((n, s) => n + s.count, 0);
  const fullTotal = pkg.subtests.reduce((n, s) => n + (s.count ?? 10), 0);
  const fullMinutes = pkg.durationMinutes ?? fullTotal;
  return {
    sections,
    durationMinutes: size === 'full' ? fullMinutes : Math.max(10, Math.round((fullMinutes * total) / fullTotal)),
    passing: Object.fromEntries(pkg.subtests.filter((s) => s.passing !== undefined).map((s) => [s.id, s.passing!])),
  };
}

/** A sub-test in its full exam: SKD takes its numbers from Settings, other packages from their file. */
export function fullExam(subtest: Subtest, settings: Pick<Settings, 'counts' | 'passing'>): { count: number; passing?: number } {
  if (isSkd(packageOf(subtest))) return { count: settings.counts[subtest] ?? 0, passing: settings.passing[subtest] };
  const spec = specOf(subtest);
  return { count: spec.count ?? 0, passing: spec.passing };
}

/** A package's full exam: total questions and minutes. */
export function fullExamOf(pkg: ExamPackage, settings: Pick<Settings, 'counts' | 'durationMinutes'>): { total: number; durationMinutes: number } {
  if (isSkd(pkg)) return { total: SUBTESTS.reduce((n, s) => n + settings.counts[s], 0), durationMinutes: settings.durationMinutes };
  return { total: pkg.subtests.reduce((n, s) => n + (s.count ?? 0), 0), durationMinutes: pkg.durationMinutes ?? 0 };
}

/** A pass mark scaled to the questions actually in a set (partial sets); none stays none. */
export function scaledPassing(passing: number | undefined, count: number, fullCount: number): number | undefined {
  if (passing === undefined || !fullCount || count === fullCount) return passing;
  return Math.round((passing * count) / fullCount);
}
