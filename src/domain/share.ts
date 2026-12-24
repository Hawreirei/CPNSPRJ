import { z } from 'zod';
import { ART_MOTIFS, CURL_PARTS, validArt } from './art';
import { isBuiltIn, packageOf, packages, type ExamPackage } from './examPackage';
import { packageFile, parsePackageFile } from './packageFile';
import { isImageSrc } from './questionImage';
import { SKD_SUBTESTS } from './types';
import type { ArtMotif, Blueprint, FlagKind, Question, Subtest } from './types';

/*
 * A set shared as a file or a link: the set's name and blueprint and its questions, without
 * anything personal (API keys never; no attempts, notebook, ratings, reports or, unless chosen,
 * notes). A received file is untrusted: it is validated field by field before anything is stored,
 * and its text is only ever rendered as text.
 */

/** SKD sets: unchanged since #30, so older versions of the app still read them. */
export const SHARE_VERSION = 1;
/**
 * Sets with sub-tests of other exam packages (#45). Older versions only know TWK/TIU/TKP; the higher
 * version makes them say "perbarui aplikasi" instead of failing on an unknown sub-test.
 */
export const SHARE_VERSION_PACKAGES = 2;
/**
 * Sets with figural pictures older versions cannot draw (scenes, cubes, folds, new shapes). Older
 * versions would reject them on validation with an unclear error; this makes them ask for an update.
 */
export const SHARE_VERSION_FIGURAL = 3;
/**
 * Sets with a matrix of 4 or 6 boxes (2×2, 2×3). Older versions draw every matrix 3 wide, so they
 * would show these in the wrong rows; this makes them ask for an update.
 */
export const SHARE_VERSION_MATRIX = 4;
/** Sets with curved pictures (hair, spirals, rings …), which older versions have no drawing for. */
export const SHARE_VERSION_CURVES = 5;
/** The newest file version this app reads. */
export const SHARE_VERSION_MAX = SHARE_VERSION_CURVES;
/** Imported packages a set may carry (a set is normally one package). */
const MAX_PACKAGES = 3;

/** Shown when a set holding questions copied from photos or PDFs (#38) is shared. */
export const COPYRIGHT_SHARE =
  'Bagikan hanya bila soal itu milik Anda sendiri atau lisensinya membolehkan dibagikan. Soal dari buku, bimbel, atau tryout berbayar tidak boleh dibagikan tanpa izin pemegang hak ciptanya.';
const MAX_QUESTIONS = 300;
const text = (max: number) => z.string().max(max);

/** Flags worth keeping from the sender: a second model's opinion and duplicates. The rest are recomputed. */
export const SHARED_FLAG_KINDS = new Set<FlagKind>(['cross-check-mismatch', 'cross-checked', 'duplicate']);

const label = z.enum(['A', 'B', 'C', 'D', 'E']);
const finite = z.number().finite();
/** The first kind of figural picture, as versions before SHARE_VERSION_FIGURAL know it. */
const oldCell = z.object({
  shape: z.enum(['circle', 'square', 'triangle', 'diamond', 'star', 'arrow', 'pentagon']),
  fill: z.enum(['solid', 'empty', 'striped']),
  rotation: finite.min(-720).max(720),
  count: z.number().int().min(1).max(4),
});
const OLD_LAYOUTS = ['series', 'analogy', 'matrix', 'transform', 'odd-one-out'] as const;
const fill = z.enum(['solid', 'empty', 'striped', 'dotted']);
const deg = finite.min(-720).max(720);
const face = z.strictObject({
  sym: z.enum(['white', 'black', 'dot', 'circle', 'cross', 'xcross', 'arrow', 'half', 'corner', 'bar', 'star', 'diamond']),
  rot: z.number().int().min(-8).max(8),
});
const hole = z.number().int().min(0).max(15);
const foldKind = z.enum(['R>L', 'L>R', 'T>B', 'B>T', 'TR>BL', 'TL>BR']);
// New kinds are strict: an unknown field means a newer app made the picture, so it would be drawn wrong.
const cell = z.union([
  z.object({
    shape: z.enum(['circle', 'square', 'triangle', 'diamond', 'star', 'arrow', 'pentagon', 'hexagon']),
    fill,
    rotation: deg,
    count: z.number().int().min(1).max(6),
  }),
  z.strictObject({
    kind: z.literal('scene'),
    frame: z.enum(['plain', 'diag4', 'quad4', 'ring8', 'pie8']),
    objects: z
      .array(
        z.strictObject({
          glyph: z.enum(['arrow', 'dblarrow', 'pin', 'tab', 'dot', 'ring', 'square', 'rect', 'cross', 'star', 'triangle', 'eq', 'L', 'flag', 'half', 'wedge', 'swedge']),
          slot: z.number().int().min(0).max(15),
          anchor: z.enum(['in', 'out']).optional(),
          dir: deg.optional(),
          mirrored: z.boolean().optional(),
          fill: fill.optional(),
          span: z.number().int().min(1).max(8).optional(),
        }),
      )
      .max(6),
  }),
  z.strictObject({
    kind: z.literal('strokes'),
    strands: z.number().int().min(2).max(4),
    apex: deg,
    attached: z.boolean(),
    dots: z.number().int().min(0).max(4),
    dotSide: deg,
  }),
  z.strictObject({ kind: z.literal('lines'), segs: z.array(z.number().int().min(0).max(19)).max(20) }),
  z.strictObject({ kind: z.literal('cube'), front: face, top: face, right: face }),
  z.strictObject({ kind: z.literal('face'), face }),
  z.strictObject({ kind: z.literal('num'), value: z.number().int().min(-9999).max(9999) }),
  z.strictObject({
    kind: z.literal('net'),
    squares: z.array(z.strictObject({ x: z.number().int().min(0).max(6), y: z.number().int().min(0).max(6), face })).length(6),
  }),
  z.strictObject({ kind: z.literal('holes'), holes: z.array(hole).max(16) }),
  z.strictObject({ kind: z.literal('fold'), folds: z.array(foldKind).max(4), holes: z.array(hole).max(16).optional() }),
  // Each property must be one of the motif's own, with a value that can be drawn.
  z.strictObject({ kind: z.literal('art'), motif: z.enum(ART_MOTIFS as [ArtMotif, ...ArtMotif[]]), v: z.record(text(20), z.number().int()) }).refine(validArt),
  z.strictObject({
    kind: z.literal('curls'),
    parts: z
      .array(
        z
          .number()
          .int()
          .min(0)
          .max(CURL_PARTS - 1),
      )
      .max(CURL_PARTS),
  }),
]);
// Any package's sub-test id; whether it is known is checked after parsing (parseShared).
const subtest = z.string().regex(/^[A-Z][A-Z0-9-]{1,23}$/, 'id sub-tes tidak valid');
const difficulty = z.enum(['mudah', 'sedang', 'sulit']);

const questionSchema = z.object({
  id: text(80),
  subtest,
  topic: text(80).min(1),
  difficulty,
  stem: text(4000).min(1),
  options: z
    .array(
      z.object({
        label,
        text: text(1000),
        score: z.number().int().min(0).max(10),
        figure: cell.optional(),
        rationale: text(600).optional(),
      }),
    )
    .min(2)
    .max(5),
  answer: label.optional(),
  explanation: text(6000),
  reference: text(500).optional(),
  confidence: z.enum(['high', 'low']).optional(),
  mathExpression: text(300).optional(),
  figure: z.object({ layout: z.enum([...OLD_LAYOUTS, 'single', 'views', 'sum', 'fold']), cells: z.array(cell.nullable()).max(9) }).optional(),
  figureMeta: z
    .strictObject({
      archetype: text(40),
      families: z.array(text(40)).max(8),
      signature: text(300),
      complexity: z.number().int().min(0).max(30),
      tracks: z
        .array(z.strictObject({ label: text(120), values: z.array(text(120)).max(12) }))
        .max(8)
        .optional(),
    })
    .optional(),
  data: z
    .object({
      kind: z.enum(['table', 'bar', 'line', 'pie']),
      title: text(200),
      unit: text(40),
      category: text(60),
      labels: z.array(text(60)).min(1).max(12),
      series: z
        .array(z.object({ name: text(60), values: z.array(finite).max(12) }))
        .min(1)
        .max(4),
    })
    .optional(),
  passage: z.object({ id: text(80), title: text(200).optional(), text: text(8000).min(1), questionIds: z.array(text(80)).max(10).optional() }).optional(),
  // A picture cut from a page (#49): only a JPEG/PNG data URL, never anything that loads from elsewhere.
  image: z
    .object({ src: z.string().refine(isImageSrc, 'gambar soal tidak valid'), alt: text(300), width: z.number().int().min(1).max(4000), height: z.number().int().min(1).max(4000) })
    .optional(),
  notes: z
    .array(z.object({ text: text(4000), at: finite }))
    .max(20)
    .optional(),
  flags: z
    .array(z.object({ kind: z.string(), message: text(500), severity: z.enum(['info', 'warn']) }))
    .max(20)
    .default([]),
  hash: text(80).optional(),
  source: z.enum(['ai', 'procedural', 'manual', 'import']),
});

const blueprintSchema = z.object({
  sections: z
    .array(
      z.object({
        subtest,
        count: z.number().int().min(0).max(500),
        topics: z.array(text(80)).max(60),
        difficulty: z.enum(['mudah', 'sedang', 'sulit', 'campuran']),
        weights: z.record(z.string(), finite).optional(),
      }),
    )
    .max(10),
  durationMinutes: z.number().int().min(1).max(600),
  // SKD sets carry all three pass marks; other packages may have none (decided by ranking).
  passing: z.record(subtest, finite),
});

const fileSchema = z.object({
  app: z.literal('cpns-skd-builder'),
  kind: z.literal('set'),
  version: z.number().int(),
  exportedAt: text(40).optional(),
  set: z.object({ name: text(120).min(1), blueprint: blueprintSchema }),
  questions: z.array(questionSchema).min(1, 'set kosong').max(MAX_QUESTIONS, `paling banyak ${MAX_QUESTIONS} soal`),
  // Checked one by one with the package file rules (parsePackageFile).
  packages: z.array(z.unknown()).max(MAX_PACKAGES).optional(),
});

export type SharedQuestion = z.infer<typeof questionSchema>;
export interface SharedSet {
  app: 'cpns-skd-builder';
  kind: 'set';
  version: number;
  exportedAt?: string;
  set: { name: string; blueprint: Blueprint };
  questions: SharedQuestion[];
  /** Imported exam packages the questions belong to, which the receiver may not have. Built-in ones never travel. */
  packages?: ExamPackage[];
}

/**
 * What a set looks like when shared: questions stripped of everything personal. Questions copied
 * from the learner's own photos or PDFs stay out unless they choose to share them (#38).
 */
export function toShared(name: string, blueprint: Blueprint, questions: Question[], opts: { includeNotes?: boolean; includeImported?: boolean } = {}): SharedSet {
  const shared = questions.filter((q) => opts.includeImported || q.source !== 'import');
  const skd = [...shared.map((q) => q.subtest), ...blueprint.sections.map((s) => s.subtest)].every(isSkdSubtest);
  const carried = [...new Set(shared.map((q) => packageOf(q.subtest)))].filter((p) => !isBuiltIn(p));
  return {
    app: 'cpns-skd-builder',
    kind: 'set',
    version: shared.some(curvedFigural)
      ? SHARE_VERSION_CURVES
      : shared.some(smallMatrix)
        ? SHARE_VERSION_MATRIX
        : shared.some(newFigural)
          ? SHARE_VERSION_FIGURAL
          : skd
            ? SHARE_VERSION
            : SHARE_VERSION_PACKAGES,
    exportedAt: new Date().toISOString(),
    set: { name, blueprint },
    ...(carried.length ? { packages: carried } : {}),
    questions: shared.map((q) => ({
      id: q.id,
      subtest: q.subtest,
      topic: q.topic,
      difficulty: q.difficulty,
      stem: q.stem,
      options: q.options.map(({ label, text, score, figure, rationale }) => ({ label, text, score, ...(figure ? { figure } : {}), ...(rationale ? { rationale } : {}) })),
      ...(q.answer ? { answer: q.answer } : {}),
      explanation: q.explanation,
      ...(q.reference ? { reference: q.reference } : {}),
      ...(q.confidence ? { confidence: q.confidence } : {}),
      ...(q.mathExpression ? { mathExpression: q.mathExpression } : {}),
      ...(q.figure ? { figure: q.figure } : {}),
      ...(q.figureMeta ? { figureMeta: q.figureMeta } : {}),
      ...(q.data ? { data: q.data } : {}),
      ...(q.passage ? { passage: q.passage } : {}),
      ...(q.image ? { image: q.image } : {}),
      ...(opts.includeNotes && q.notes?.length ? { notes: q.notes } : {}),
      flags: q.flags.filter((f) => SHARED_FLAG_KINDS.has(f.kind)),
      hash: q.hash,
      source: q.source,
    })),
  };
}

/** Validate a received file or link. Throws, in Indonesian, saying what is wrong; stores nothing. */
export function parseShared(raw: unknown): SharedSet {
  const kind = (raw as { kind?: unknown } | null)?.kind;
  if (!raw || typeof raw !== 'object' || (raw as { app?: unknown }).app !== 'cpns-skd-builder' || kind !== 'set') {
    throw new Error(
      kind === undefined && (raw as { sets?: unknown } | null)?.sets ? 'Ini berkas cadangan, bukan set bersama. Pulihkan lewat Pengaturan.' : 'Berkas bukan set bersama SKORIN.',
    );
  }
  const version = (raw as { version?: unknown }).version;
  if (typeof version === 'number' && version > SHARE_VERSION_MAX) throw new Error('Set ini dibuat oleh versi aplikasi yang lebih baru. Perbarui aplikasi lalu coba lagi.');
  const r = fileSchema.safeParse(raw);
  if (!r.success) {
    const i = r.error.issues[0];
    throw new Error(`Set tidak valid${i.path.length ? ` (${i.path.join('.')})` : ''}: ${i.message}.`);
  }
  const carried = (r.data.packages ?? []).map((p, i) => {
    try {
      return parsePackageFile(JSON.parse(packageFile(p as ExamPackage)));
    } catch (e) {
      throw new Error(`Paket ujian ke-${i + 1} di set ini tidak valid: ${(e as Error).message}`);
    }
  });
  // Every sub-test must belong to a package the receiver has, or to one the set carries.
  const known = new Set([...packages(), ...carried].flatMap((p) => p.subtests.map((s) => s.id)));
  for (const s of [...r.data.questions.map((q) => q.subtest), ...r.data.set.blueprint.sections.map((x) => x.subtest)]) {
    if (!known.has(s))
      throw new Error(`Set ini memakai sub-tes "${s}" dari paket ujian yang tidak ada di aplikasi Anda. Minta pengirim membagikannya lagi dengan versi aplikasi terbaru.`);
  }
  return { ...(r.data as Omit<SharedSet, 'packages'>), ...(carried.length ? { packages: carried } : {}) };
}

const isSkdSubtest = (s: Subtest) => (SKD_SUBTESTS as string[]).includes(s);

/** Whether a question has a 2×2 or 2×3 matrix, which versions before SHARE_VERSION_MATRIX draw wrong. */
export const smallMatrix = (q: Question) => q.figure?.layout === 'matrix' && q.figure.cells.length < 9;

const picsOf = (q: Question) => [...(q.figure?.cells ?? []), ...q.options.map((o) => o.figure)].filter((c) => !!c);

/** Whether a question has curved pictures, which versions before SHARE_VERSION_CURVES cannot read. */
export const curvedFigural = (q: Question) => picsOf(q).some((c) => 'kind' in c && (c.kind === 'art' || c.kind === 'curls'));

/** Whether a question has figural pictures that versions before SHARE_VERSION_FIGURAL cannot read. */
export function newFigural(q: Question): boolean {
  const pics = picsOf(q);
  if (q.figure && !(OLD_LAYOUTS as readonly string[]).includes(q.figure.layout)) return true;
  if ((q.figure?.cells.length ?? 0) > 9) return true;
  return pics.some((c) => !oldCell.safeParse(c).success);
}

/* ------------------------------------------------------------ bundles */

/** Sets in one bundle file: a seller's whole pack, imported in one go. */
export const MAX_BUNDLE_SETS = 50;

export interface SharedBundle {
  app: 'cpns-skd-builder';
  kind: 'bundle';
  version: number;
  name: string;
  sets: SharedSet[];
}

/** Several shared sets in one file. Its version is the highest of its sets, so an older app asks for an update. */
export function toBundle(name: string, sets: SharedSet[]): SharedBundle {
  return { app: 'cpns-skd-builder', kind: 'bundle', version: Math.max(SHARE_VERSION, ...sets.map((s) => s.version)), name, sets };
}

const bundleSchema = z.object({
  app: z.literal('cpns-skd-builder'),
  kind: z.literal('bundle'),
  version: z.number().int(),
  name: text(120).min(1),
  sets: z.array(z.unknown()).min(1, 'bundel kosong').max(MAX_BUNDLE_SETS, `paling banyak ${MAX_BUNDLE_SETS} set`),
});

/** Validate a bundle: every set in it is checked like a set received alone. Throws, in Indonesian; stores nothing. */
export function parseBundle(raw: unknown): SharedBundle {
  const version = (raw as { version?: unknown } | null)?.version;
  if (typeof version === 'number' && version > SHARE_VERSION_MAX) throw new Error('Bundel ini dibuat oleh versi aplikasi yang lebih baru. Perbarui aplikasi lalu coba lagi.');
  const r = bundleSchema.safeParse(raw);
  if (!r.success) {
    const i = r.error.issues[0];
    throw new Error(`Bundel tidak valid${i.path.length ? ` (${i.path.join('.')})` : ''}: ${i.message}.`);
  }
  const sets = r.data.sets.map((s, i) => {
    try {
      return parseShared(s);
    } catch (e) {
      throw new Error(`Set ke-${i + 1} di bundel ini: ${(e as Error).message}`);
    }
  });
  return { ...r.data, kind: 'bundle', sets };
}

/** A received file: one set or a bundle of sets. */
export function parseSharedFile(raw: unknown): { bundleName?: string; sets: SharedSet[] } {
  if ((raw as { kind?: unknown } | null)?.kind === 'bundle') {
    const b = parseBundle(raw);
    return { bundleName: b.name, sets: b.sets };
  }
  return { sets: [parseShared(raw)] };
}

/* -------------------------------------------------------------- links */

/** Set data in a link goes after "#/import?d=", in the fragment: browsers never send it to a server. */
export const LINK_PREFIX = '#/import?d=';
/** Longer links are cut by chat apps; such sets are shared as a file. */
export const MAX_LINK = 8000;
/** A QR code holds at most about 2.9 kB; links up to this length get one. */
export const MAX_QR_LINK = 2800;

const toBase64Url = (bytes: Uint8Array) => {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromBase64Url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}

/** The set, compressed (deflate, built into the browser) and URL-safe. */
export async function encodeLinkData(shared: SharedSet): Promise<string> {
  const { exportedAt: _drop, ...lean } = shared;
  return toBase64Url(await pipe(new TextEncoder().encode(JSON.stringify(lean)), new CompressionStream('deflate-raw')));
}

export async function decodeLinkData(d: string): Promise<unknown> {
  try {
    return JSON.parse(new TextDecoder().decode(await pipe(fromBase64Url(d), new DecompressionStream('deflate-raw'))));
  } catch {
    throw new Error('Tautan rusak atau terpotong. Minta tautan baru atau berkasnya.');
  }
}
