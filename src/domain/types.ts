import type { ExamPackage } from './examPackage';

/** SKD CPNS sub-tests: the built-in exam, and everything the app had before exam packages (#37). */
export type SkdSubtest = 'TWK' | 'TIU' | 'TKP';
/**
 * A sub-test id from an exam package (domain/examPackage.ts). Ids are unique across packages, so a
 * question's sub-test alone says how it is scored. SKD CPNS uses 'TWK', 'TIU' and 'TKP'.
 */
export type Subtest = string;
/** The SKD CPNS sub-tests, in exam order. Analytics, plans and streaks are about these. */
export const SKD_SUBTESTS: SkdSubtest[] = ['TWK', 'TIU', 'TKP'];
export const SUBTESTS: Subtest[] = SKD_SUBTESTS;

export type Difficulty = 'mudah' | 'sedang' | 'sulit';
export type DifficultyChoice = Difficulty | 'campuran';

export type OptionLabel = 'A' | 'B' | 'C' | 'D' | 'E';
export const OPTION_LABELS: OptionLabel[] = ['A', 'B', 'C', 'D', 'E'];

/** Figural cell used by in-app SVG rendering for TIU figural questions. */
export type ShapeKind = 'circle' | 'square' | 'triangle' | 'diamond' | 'star' | 'arrow' | 'pentagon' | 'hexagon';
export type Fill = 'solid' | 'empty' | 'striped' | 'dotted';
/** One shape drawn 1–6 times (the first figural questions, still made for simple rules). */
export interface FigureCell {
  shape: ShapeKind;
  fill: Fill;
  rotation: number; // degrees
  count: number; // 1-6 copies of the shape
}

/*
 * Scenes (#figural v2, docs/rancangan-figural-v2.md): a frame with numbered places and a few
 * objects placed in them, each moving by its own rule. An object is told apart by its glyph, so a
 * scene never holds two objects with the same glyph.
 */
export type GlyphKind =
  | 'arrow' // panah
  | 'dblarrow' // panah ganda
  | 'pin' // pentol
  | 'tab' // segitiga tempel pada sisi persegi tengah (in: di dalam, out: di luar)
  | 'dot'
  | 'ring'
  | 'square'
  | 'rect'
  | 'cross'
  | 'star'
  | 'triangle'
  | 'eq'
  | 'L'
  | 'flag'
  | 'half'
  | 'wedge' // juring hitam (pie8)
  | 'swedge'; // juring arsir (pie8)
/**
 * plain: a square in the middle, places 0–7 clockwise around it from the top (even: sides,
 * odd: corners); diag4: four triangles split by the diagonals (0 top, clockwise); quad4: four
 * quadrants (0 top-left, clockwise); ring8: eight places on a circle; pie8: eight slices.
 */
export type FrameKind = 'plain' | 'diag4' | 'quad4' | 'ring8' | 'pie8';
export interface SceneObject {
  glyph: GlyphKind;
  slot: number;
  /** plain frame: inside or outside the middle square. */
  anchor?: 'in' | 'out';
  /** Degrees clockwise from pointing up. */
  dir?: number;
  mirrored?: boolean;
  fill?: Fill;
  /** pie8 wedges: how many slices. */
  span?: number;
}
export interface SceneCell {
  kind: 'scene';
  frame: FrameKind;
  objects: SceneObject[];
}
/** Lines from one point (apex) and dots: attached at the line ends, or in a row along one side. */
export interface StrokeCell {
  kind: 'strokes';
  strands: number; // 2–4
  /** Where the apex points, degrees (0 up). */
  apex: number;
  attached: boolean;
  dots: number; // 0–4
  /** Side the detached dots line up on, degrees (0 top). */
  dotSide: number;
}
/** Segments on a 3×3 grid of points (ids from LATTICE_SEGMENTS, 0–19). */
export interface LinesCell {
  kind: 'lines';
  segs: number[];
}
/** What is drawn on one face of a cube; `rot` is in quarter turns clockwise. */
export type FaceSymbol = 'white' | 'black' | 'dot' | 'circle' | 'cross' | 'xcross' | 'arrow' | 'half' | 'corner' | 'bar' | 'star' | 'diamond';
export interface Face {
  sym: FaceSymbol;
  rot: number;
}
/** A cube seen from the front-right-top: three faces. */
export interface CubeCell {
  kind: 'cube';
  front: Face;
  top: Face;
  right: Face;
}
/** A number in a number table (Tabel Angka); its options are plain numbers. */
export interface NumCell {
  kind: 'num';
  value: number;
}
/** One face on its own (an answer such as "the face opposite …"). */
export interface FaceCell {
  kind: 'face';
  face: Face;
}
/** A cube net: six squares at grid positions, each with a face. */
export interface NetCell {
  kind: 'net';
  squares: { x: number; y: number; face: Face }[];
}
/** A square sheet with holes, on a 4×4 grid of places (0–15, row by row). */
export interface HolesCell {
  kind: 'holes';
  holes: number[];
}
/** A folding step: which folds were made so far (each "kanan-ke-kiri" and so on), and holes punched in the last. */
export interface FoldCell {
  kind: 'fold';
  folds: FoldKind[];
  holes?: number[];
}
export type FoldKind = 'R>L' | 'L>R' | 'T>B' | 'B>T' | 'TR>BL' | 'TL>BR';
/** Curved, organic pictures; what each motif has is in domain/art.ts. */
export type ArtMotif = 'rambut' | 'spiral' | 'bulu' | 'pusaran' | 'cincin' | 'gelombang' | 'serat' | 'ranting' | 'mata';
export interface ArtCell {
  kind: 'art';
  motif: ArtMotif;
  /** The value of each of the motif's properties, by id. */
  v: Record<string, number>;
}
/** Curved strokes laid over each other: 0–7 hairs from the centre, 8–15 arcs around it, clockwise from the top. */
export interface CurlsCell {
  kind: 'curls';
  parts: number[];
}
/** Any figural picture: a stem cell or an option. The first kind has no `kind`. */
export type Pic = FigureCell | SceneCell | StrokeCell | LinesCell | CubeCell | FaceCell | NetCell | HolesCell | FoldCell | NumCell | ArtCell | CurlsCell;

export interface Figure {
  /**
   * series: a row of steps; analogy: a : b :: c : ?; matrix: 3×3, row by row; transform: a figure
   * and its rotated or mirrored result; odd-one-out: no stem figure, the five options are the puzzle;
   * single: one picture (a cube net, a cube); views: several pictures side by side (cubes);
   * sum: rows of "a ⊕ b = c", the last ending in "?"; fold: folding steps, the last one punched.
   */
  layout: 'series' | 'analogy' | 'matrix' | 'transform' | 'odd-one-out' | 'single' | 'views' | 'sum' | 'fold';
  /** `null` marks the "?" cell. */
  cells: (Pic | null)[];
}

/** One rule of a figural question, step by step, for "Telusuri pola". */
export interface FigureTrack {
  label: string;
  /** What the rule gives at each step, the "?" step included. */
  values: string[];
}
/** How a figural question was made: for variety across a set, the trace, and practice by rule kind. */
export interface FigureMeta {
  /** Recipe, e.g. "orbit", "regions", "cube-net". */
  archetype: string;
  /** Kinds of rule used, e.g. "orbit", "alternate", "rotate". */
  families: string[];
  /** Archetype and rules without the random looks; equal signatures are the same pattern. */
  signature: string;
  /** docs/rancangan-figural-v2.md §3.4. */
  complexity: number;
  tracks?: FigureTrack[];
}

export interface QuestionNote {
  text: string;
  at: number;
}

export interface Passage {
  id: string;
  title?: string;
  text: string;
  /** The group's questions in reading order; the database returns them in no particular order. */
  questionIds?: string[];
}

export interface DataSeries {
  name: string;
  values: number[];
}

/** Numbers drawn by the app for a data-analysis question. */
export interface DataFigure {
  kind: 'table' | 'bar' | 'line' | 'pie';
  title: string;
  /** Unit of the values ("ton", "orang"); a pie chart's values are percentages. */
  unit: string;
  /** Heading of the category column, e.g. "Tahun" or "Kecamatan". */
  category: string;
  labels: string[];
  /** Charts plot one series (one axis, no legend); a table may have several columns. */
  series: DataSeries[];
}

export interface QuestionOption {
  label: OptionLabel;
  text: string;
  /** TWK/TIU: 5 for the correct option, 0 otherwise. TKP: 1-5. */
  score: number;
  /** TKP: why this option earns its score (asked for on hard questions). */
  rationale?: string;
  figure?: Pic;
}

export type FlagKind =
  | 'math-mismatch'
  | 'math-corrected'
  | 'explanation-mismatch'
  | 'tkp-spread'
  /** The answer (or a graded question's best option) stands out by length alone. */
  | 'option-giveaway'
  /** A distractor can be struck out, or the key spotted, from a surface cue (escape clause, absolute word, polarity, even spread). */
  | 'option-weak'
  | 'twk-unverified'
  | 'low-confidence'
  | 'structure'
  | 'duplicate'
  /** A second model, shown no key, picked another option. */
  | 'cross-check-mismatch'
  /** A second model, shown no key, picked the same option. */
  | 'cross-checked'
  /** Cross-check was on but could not run for this question (e.g. quota used up). */
  | 'cross-check-pending'
  /** The learner reported a problem; mirrors `Question.report` until they withdraw it. */
  | 'user-report'
  /** Copied from a photo or PDF page by a model, and not yet marked as checked by the learner. */
  | 'import-unchecked';

export type ReportReason = 'kunci-salah' | 'ambigu' | 'usang' | 'typo' | 'lainnya';

export interface QuestionReport {
  reason: ReportReason;
  note?: string;
  at: number;
}

export interface Flag {
  kind: FlagKind;
  message: string;
  severity: 'info' | 'warn';
}

export interface QuestionImage {
  /** data:image/jpeg;base64,… — never a URL to load from elsewhere (domain/questionImage.ts checks it). */
  src: string;
  /** Text alternative, written by the learner. */
  alt: string;
  width: number;
  height: number;
}

export interface Question {
  id: string;
  subtest: Subtest;
  topic: string;
  difficulty: Difficulty;
  stem: string;
  options: QuestionOption[];
  /** Correct label for TWK/TIU. Undefined for TKP. */
  answer?: OptionLabel;
  explanation: string;
  /** TWK: legal basis / historical reference. */
  reference?: string;
  confidence?: 'high' | 'low';
  /** TIU numerical: expression that mathjs evaluates to the correct answer. */
  mathExpression?: string;
  figure?: Figure;
  /** Procedural figural questions: how they were made (absent on older ones). */
  figureMeta?: FigureMeta;
  /** TIU data analysis: the numbers the question is about, shown as a table or a chart. */
  data?: DataFigure;
  /**
   * A reading text shared by a group of questions. Each question in the group carries the same
   * passage (same id), so every view and export has it without a lookup.
   */
  passage?: Passage;
  flags: Flag[];
  locked: boolean;
  starred: boolean;
  hash: string;
  originSetId?: string;
  /** A problem the learner reported. Kept until they withdraw it; never cleared automatically. */
  report?: QuestionReport;
  /** The learner's 1–5 rating. Low-rated questions are picked last from the bank. */
  rating?: number;
  /** Notes the learner kept, e.g. a tutor's explanation. */
  notes?: QuestionNote[];
  /** A picture cut from the learner's own page when importing (#49). */
  image?: QuestionImage;
  /** Came in a shared set from someone else: which set, and when it was imported. */
  importedFrom?: { name: string; at: number };
  /** `import`: copied from the learner's photo or PDF page by a model (#38). */
  source: 'ai' | 'procedural' | 'manual' | 'import';
  createdAt: number;
  updatedAt: number;
}

export interface SectionSpec {
  subtest: Subtest;
  count: number;
  topics: string[];
  difficulty: DifficultyChoice;
  /** Relative share per topic from the syllabus profile; missing means an even spread. */
  weights?: Record<string, number>;
}

export interface Blueprint {
  sections: SectionSpec[];
  durationMinutes: number;
  /** Pass mark per sub-test; a sub-test without one is decided by ranking. */
  passing: Partial<Record<Subtest, number>>;
}

export interface BatchItem {
  topic: string;
  difficulty: Difficulty;
  /** The question model to write, by name (src/domain/questionModels.ts); absent for topics without models. */
  model?: string;
}

export interface PlanBatch {
  id: string;
  subtest: Subtest;
  /** One entry per question to write; a batch may mix topics of the same sub-test. */
  items: BatchItem[];
  count: number;
  status: 'pending' | 'done' | 'failed';
  error?: string;
  /** Question IDs this batch should rewrite / mirror. */
  basedOn?: string[];
}

export type SetStatus = 'draft' | 'generating' | 'paused' | 'ready';

export interface QSet {
  id: string;
  name: string;
  blueprint: Blueprint;
  questionIds: string[];
  status: SetStatus;
  source: 'ai' | 'bank' | 'variant' | 'remedial';
  batches: PlanBatch[];
  keyId?: string;
  /** Model chosen for this set; overrides the key's model when set. */
  model?: string;
  usage: { inputTokens: number; outputTokens: number; requests: number };
  createdAt: number;
  updatedAt: number;
}

export interface SubtestResult {
  subtest: Subtest;
  score: number;
  max: number;
  /** Absent for a sub-test without a pass mark (an exam decided by ranking). */
  passing?: number;
  passed?: boolean;
  correct: number;
  answered: number;
  total: number;
}

export interface TopicResult {
  subtest: Subtest;
  topic: string;
  score: number;
  max: number;
  total: number;
}

export interface AttemptResult {
  perSubtest: SubtestResult[];
  topics: TopicResult[];
  total: number;
  maxTotal: number;
  /** Whether every sub-test met its pass mark; absent when a sub-test has none. */
  passedAll?: boolean;
}

/** `exam`: CAT simulation, answers hidden until submit. `practice`: key and explanation shown after each answer. */
export type AttemptMode = 'exam' | 'practice';

export interface Attempt {
  id: string;
  setId: string;
  setName: string;
  /** Missing on attempts saved before practice mode existed; those are exams. */
  mode?: AttemptMode;
  questionIds: string[];
  startedAt: number;
  /** `UNTIMED` when the attempt has no time limit. */
  endsAt: number;
  finishedAt?: number;
  answers: Record<string, OptionLabel>;
  flagged: string[];
  timeSpent: Record<string, number>;
  currentIndex: number;
  passing: Partial<Record<Subtest, number>>;
  result?: AttemptResult;
  /** Exam taken in "Mode CAT": full screen where supported, and leaving the tab is recorded. */
  catMode?: boolean;
  /** Mode CAT option: each sub-test in turn, with no way back to an earlier one. */
  lockedOrder?: boolean;
  /** Mode CAT: each time the exam tab was hidden, when and for how long. Recorded only, never penalised. */
  tabAways?: TabAway[];
  /** Drill Kilat (Tips & Trik TIU): a practice of one TIU type against its time target. */
  drill?: DrillInfo;
}

export interface DrillInfo {
  topic: string;
  /** Target seconds per question; going over is recorded, never enforced. */
  targetSeconds: number;
}

export interface TabAway {
  at: number;
  ms: number;
}

/** Self-assessment after seeing the explanation in a review. */
export type Grade = 'lupa' | 'sulit' | 'baik' | 'mudah';
export const GRADES: Grade[] = ['lupa', 'sulit', 'baik', 'mudah'];

/** Why a question went wrong, tagged by the learner (optional). */
export type ReasonTag = 'konsep' | 'hitung' | 'terburu' | 'tebakan' | 'paham-soal' | 'waktu';
export const REASON_TAGS: { id: ReasonTag; label: string }[] = [
  { id: 'konsep', label: 'Salah konsep' },
  { id: 'hitung', label: 'Salah hitung' },
  { id: 'terburu', label: 'Terburu-buru' },
  { id: 'tebakan', label: 'Tebakan' },
  { id: 'paham-soal', label: 'Tidak paham soal' },
  { id: 'waktu', label: 'Kehabisan waktu' },
];

/** One entry in the mistake notebook, scheduled with SM-2. Keyed by question. */
export interface ReviewItem {
  questionId: string;
  /** Local midnight of the day the item is due. */
  due: number;
  /** Days until the next review; 0 = never reviewed. */
  interval: number;
  ease: number;
  /** Successful reviews in a row. */
  reps: number;
  /** Times forgotten: graded "Lupa", or wrong again in a later attempt. */
  lapses: number;
  reasonTags: ReasonTag[];
  addedAt: number;
  lastReviewedAt?: number;
  lastGrade?: Grade;
  /** Attempt that first added the question. */
  sourceAttemptId?: string;
}

/** A flashcard being learned (#47): its spaced-repetition schedule, the same as a notebook question's. */
export interface CardState {
  /** Stable id from src/domain/cards.ts, e.g. "uud-28I-1" or "pancasila-4". */
  cardId: string;
  due: number;
  interval: number;
  ease: number;
  reps: number;
  lapses: number;
  addedAt: number;
  /** First time the card was graded: new cards a day are limited by it. */
  firstReviewedAt?: number;
  lastReviewedAt?: number;
  lastGrade?: Grade;
}

/** How far a Video Pembahasan was watched (#180). */
export interface VideoView {
  /** As in domain/video.ts, e.g. "tiu-deret-angka". */
  videoId: string;
  /** Farthest second played. */
  farSec: number;
  /** First time it was played to the end. */
  finishedAt?: number;
}

/** `cloud`: the app's own server (SaaS mode), which holds the AI key and checks the subscription. */
export type ProviderId = 'gemini' | 'openai' | 'anthropic' | 'compat' | 'cloud';

export interface ApiKeyRecord {
  id: string;
  provider: ProviderId;
  label: string;
  model: string;
  baseUrl?: string;
  /** Encrypted key; absent for a session-only key, whose secret lives in sessionStorage only. */
  cipher?: ArrayBuffer;
  iv?: Uint8Array<ArrayBuffer>;
  /** "Jangan simpan": the key itself is never written to IndexedDB and is gone when the tab closes. */
  sessionOnly?: boolean;
  isDefault: boolean;
  createdAt: number;
  /** Self-imposed rate limits matching the key's plan (0 = no limit). */
  limits?: KeyLimits;
  /** Cached model list from the provider (with display names when the provider gives them). */
  models?: ModelInfo[];
  modelsFetchedAt?: number;
  /** When true, the app keeps `model` on the newest stable recommended model. */
  autoModel?: boolean;
  modelCheckedAt?: number;
}

export interface ModelInfo {
  id: string;
  /** Provider's display name, e.g. "Gemini 3.5 Flash". */
  label?: string;
}

export interface KeyLimits {
  /** Requests per minute. */
  rpm: number;
  /** Input tokens per minute. */
  tpm: number;
  /** Requests per day. */
  rpd: number;
}

export interface RequestLog {
  id?: number;
  keyId: string;
  at: number;
  inputTokens: number;
}

/** The learner's own plan. Every field is optional: a plan without an exam date still sets daily targets. */
export interface StudyPlan {
  /** Local calendar date, YYYY-MM-DD. */
  examDate?: string;
  /** Target per sub-test on the full-length scale; missing ones default to the pass mark + 10%. */
  targets?: Partial<Record<Subtest, number>>;
  minutesPerDay?: number;
  /** Day of the weekly full simulation, 0 = Sunday … 6 = Saturday. */
  simulationDay?: number;
  /** Weekdays the learner plans to study (0 = Sunday); missing means every day. Other days never break a streak. */
  studyDays?: number[];
  /** Daily browser notification at a local time ("HH:MM"), shown when the app is open or next opened. */
  reminder?: { enabled: boolean; time: string };
}

/** A break from the streak (illness, holiday): local dates, inclusive; no `to` while it lasts. */
export interface StreakPause {
  from: string;
  to?: string;
}

export interface StreakSettings {
  /** Hides the streak, the "target met" mark and badges everywhere. */
  off?: boolean;
  pauses?: StreakPause[];
  /** Badges already earned, so each is announced once. */
  earned?: { id: string; at: number }[];
}

export interface KisiTopic {
  name: string;
  /** Relative share of questions; 1 when missing. */
  weight?: number;
}

/** The exam's shape a syllabus profile can carry; applied to Settings when the profile is chosen. */
export interface ExamNumbers {
  counts: Record<Subtest, number>;
  passing: Record<Subtest, number>;
  durationMinutes: number;
}

/** Topics per sub-test, and optionally the exam's numbers, as a shareable file. */
export interface KisiProfile {
  version: 1;
  id: string;
  name: string;
  /** Where the topics come from, e.g. an official decree, or "bawaan aplikasi". */
  source?: string;
  /** Date of the source, YYYY-MM-DD. */
  date?: string;
  topics: Record<Subtest, KisiTopic[]>;
  exam?: ExamNumbers;
  /** Rules the numbers cannot express (e.g. another pass mark for some applicants), shown with the profile. */
  notes?: string[];
}

export interface KisiSettings {
  activeId: string;
  custom: KisiProfile[];
}

export interface CrossCheckSettings {
  enabled: boolean;
  /** Key used for checking; defaults to the set's key. */
  keyId?: string;
  /** Model used for checking; defaults to the key's model. A different model catches more. */
  model?: string;
}

export interface Settings {
  passing: Record<Subtest, number>;
  counts: Record<Subtest, number>;
  durationMinutes: number;
  /** Questions requested per AI call. Larger = fewer requests (better for free tiers). */
  questionsPerRequest: number;
  /** Set once the old default of 20 per request has been migrated. */
  perRequestV?: number;
  concurrency: number;
  brandName: string;
  brandLogo?: string;
  /** Most reviews offered per day in the mistake notebook. */
  reviewDailyLimit: number;
  /** Absent until the learner creates a plan. */
  studyPlan?: StudyPlan;
  /** Second-opinion check of new questions by another model. Off unless enabled. */
  crossCheck?: CrossCheckSettings;
  /** Syllabus profiles the learner added, and which one is in use. Absent means the built-in one. */
  kisi?: KisiSettings;
  /** Exam packages the learner imported (PPPK and others). SKD CPNS is built in and not listed. */
  examPackages?: ExamPackage[];
  /** Streak and badges; on unless switched off. */
  streak?: StreakSettings;
  /** Newest release whose "Apa yang baru" notes were closed (#71). Absent in data from before version numbers. */
  lastSeenVersion?: string;
  /** USD per 1M tokens, keyed by model id; fallback used when unknown. */
  priceOverrides: Record<string, { input: number; output: number }>;
}
