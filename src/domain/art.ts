import type { ArtCell, ArtMotif } from './types';

/*
 * Curved, organic pictures (hair, spirals, whorls, broken rings, waves, wood grain, twigs, eyes): what
 * each motif has that can change. The drawings, the words for screen readers, the solver's features and
 * the generators all read this one table, so a property that is not drawn cannot be asked about.
 */

export interface ArtProp {
  id: string;
  /** As in "jumlah helai". */
  label: string;
  /** angle: degrees clockwise on a circle of `mod`; count: how many; pick: one of `words`. */
  kind: 'angle' | 'count' | 'pick';
  mod?: number;
  lo?: number;
  hi?: number;
  words?: string[];
}

export interface ArtSpec {
  name: string;
  props: ArtProp[];
}

const SENSE: ArtProp = { id: 'sense', label: 'lengkungan', kind: 'pick', words: ['searah jarum jam', 'berlawanan arah jarum jam'] };
const TIP: ArtProp = { id: 'tip', label: 'ujung', kind: 'pick', words: ['polos', 'bertitik hitam', 'bercincin'] };
const angle = (id: string, label: string, mod = 360): ArtProp => ({ id, label, kind: 'angle', mod });
const count = (id: string, label: string, lo: number, hi: number): ArtProp => ({ id, label, kind: 'count', lo, hi });
const core = (label: string): ArtProp => ({ id: 'core', label, kind: 'pick', words: ['kosong', 'hitam penuh', 'setengah hitam'] });

export const ART: Record<ArtMotif, ArtSpec> = {
  // The first three share all four properties, so a rule can carry over from one to another.
  rambut: { name: 'Rambut', props: [angle('dir', 'arah tumbuh'), SENSE, count('n', 'jumlah helai', 2, 7), TIP] },
  spiral: { name: 'Spiral', props: [angle('dir', 'arah ujung luar'), SENSE, count('n', 'jumlah lilitan', 1, 4), TIP] },
  bulu: { name: 'Bulu', props: [angle('dir', 'arah tumbuh'), SENSE, count('n', 'jumlah serabut', 2, 7), TIP] },
  pusaran: { name: 'Pusaran', props: [count('n', 'jumlah lengan', 3, 8), SENSE, angle('dot', 'letak titik'), core('inti')] },
  cincin: { name: 'Cincin bercelah', props: [angle('outer', 'celah cincin luar'), angle('middle', 'celah cincin tengah'), angle('inner', 'celah cincin dalam'), core('inti')] },
  gelombang: {
    name: 'Gelombang',
    props: [
      count('n', 'jumlah garis', 2, 6),
      angle('dir', 'kemiringan', 180),
      count('crest', 'jumlah puncak', 1, 4),
      { id: 'form', label: 'bentuk garis', kind: 'pick', words: ['lengkung', 'zigzag', 'kotak-kotak'] },
    ],
  },
  serat: {
    name: 'Gumpalan berserat',
    props: [angle('dir', 'arah ujung runcing'), angle('grain', 'kemiringan serat', 180), count('n', 'jumlah rambut di ujung', 1, 6), core('mata kayu')],
  },
  ranting: {
    name: 'Ranting',
    props: [angle('dir', 'arah tumbuh'), SENSE, count('out', 'daun di luar lengkungan', 0, 5), count('in', 'daun di dalam lengkungan', 0, 4)],
  },
  mata: {
    name: 'Mata',
    props: [angle('look', 'arah lirikan'), count('n', 'jumlah bulu mata', 2, 7), core('bola mata'), count('bag', 'garis di bawah mata', 0, 4)],
  },
};

export const ART_MOTIFS = Object.keys(ART) as ArtMotif[];
/** Motifs with the same four properties. */
export const KIN: ArtMotif[] = ['rambut', 'spiral', 'bulu'];

const SIDES = ['atas', 'kanan atas', 'kanan', 'kanan bawah', 'bawah', 'kiri bawah', 'kiri', 'kiri atas'];
/** Lines have no head: only their slope shows. */
const SLOPES = ['mendatar', 'miring turun ke kanan', 'tegak', 'miring naik ke kanan'];

/** The values a property can take. */
export function artValues(p: ArtProp): number[] {
  if (p.kind === 'angle') return Array.from({ length: p.mod! / 45 }, (_, i) => i * 45);
  if (p.kind === 'count') return Array.from({ length: p.hi! - p.lo! + 1 }, (_, i) => p.lo! + i);
  return p.words!.map((_, i) => i);
}

/** A value written one way: angles on their circle. */
export const artValue = (p: ArtProp, v: number) => (p.kind === 'angle' ? ((v % p.mod!) + p.mod!) % p.mod! : v);

export function artWord(p: ArtProp, v: number): string {
  if (p.kind === 'count') return `${v}`;
  if (p.kind === 'pick') return p.words![v] ?? '';
  return (p.mod === 180 ? SLOPES : SIDES)[artValue(p, v) / 45] ?? `${v}°`;
}

/** Whether a picture has exactly its motif's properties, each with a value that can be drawn. */
export function validArt(c: { motif: ArtMotif; v: Record<string, number> }): boolean {
  const spec = ART[c.motif];
  return !!spec && Object.keys(c.v).length === spec.props.length && spec.props.every((p) => p.id in c.v && artValues(p).includes(artValue(p, c.v[p.id])));
}

export const artKey = (c: ArtCell) => `art|${c.motif}|${ART[c.motif].props.map((p) => artValue(p, c.v[p.id])).join(',')}`;

export const describeArt = (c: ArtCell) => `${ART[c.motif].name}: ${ART[c.motif].props.map((p) => `${p.label} ${artWord(p, c.v[p.id])}`).join(', ')}`;

/* ------------------------------------------------------------------ curls */

/** Curved strokes that can be laid over each other: 0–7 hairs from the centre, 8–15 arcs around it, clockwise from the top. */
export const CURL_PARTS = 16;

export function describeCurls(parts: number[]): string {
  const at = (from: number) =>
    [...parts]
      .filter((p) => p >= from && p < from + 8)
      .sort((a, b) => a - b)
      .map((p) => SIDES[p - from]);
  const hairs = at(0);
  const arcs = at(8);
  const say = [hairs.length ? `helai ke ${hairs.join(', ')}` : '', arcs.length ? `busur di ${arcs.join(', ')}` : ''].filter(Boolean);
  return say.length ? `Helai lengkung: ${say.join(' dan ')}` : 'Tanpa garis';
}
