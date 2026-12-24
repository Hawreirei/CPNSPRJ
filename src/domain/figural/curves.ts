import { ART, ART_MOTIFS, artValue, artValues, artWord, CURL_PARTS, KIN, validArt, type ArtProp } from '../art';
import { describePic } from '../describe';
import { picKey } from '../pic';
import type { ArtCell, ArtMotif, CurlsCell, Difficulty, Pic, Question } from '../types';
import {
  chance,
  chooseOptions,
  pick,
  randInt,
  stemFor,
  verifyAnalogy,
  verifyDistinct,
  verifyMatrix,
  verifySeries,
  type Archetype,
  type Draft,
  type Lure,
  type Rand,
} from './build';
import { picFeats, termFeats } from './features';
import { judgeAnalogy, judgeMatrix, judgeSeries } from './solver';

/*
 * Curved, organic figures (domain/art.ts): locks of hair, spirals, whorls, broken rings, waves, wood
 * grain, twigs and eyes. They look unlike school shapes, but each has a few countable properties that
 * change by the same kinds of rule as everywhere else, and the same solver judges them.
 */

const propsOf = (m: ArtMotif) => ART[m].props;
const propOf = (m: ArtMotif, id: string) => propsOf(m).find((p) => p.id === id)!;
const art = (motif: ArtMotif, v: Record<string, number>): ArtCell => ({ kind: 'art', motif, v });
const withV = (c: ArtCell, id: string, x: number): ArtCell => art(c.motif, { ...c.v, [id]: artValue(propOf(c.motif, id), x) });
const shuffled = <T>(xs: readonly T[], r: Rand): T[] => {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
const randomArt = (m: ArtMotif, r: Rand): ArtCell => art(m, Object.fromEntries(propsOf(m).map((p) => [p.id, pick(artValues(p), r)])));

/** Pictures one property away. */
const mutations = (c: ArtCell, r: Rand): ArtCell[] =>
  propsOf(c.motif).flatMap((p) =>
    shuffled(
      artValues(p).filter((x) => x !== artValue(p, c.v[p.id])),
      r,
    )
      .slice(0, 2)
      .map((x) => withV(c, p.id, x)),
  );
/** The key's neighbours, and theirs and the lures': enough to keep the key from being the most typical option. */
const artPool = (key: ArtCell, lures: Lure[], r: Rand): ArtCell[] => {
  const one = mutations(key, r);
  return [...one, ...[...one, ...lures.map((l) => l.pic as ArtCell)].flatMap((x) => mutations(x, r))].filter(validArt);
};

const turnWords = (deg: number, mod = 360) => {
  const d = ((deg % mod) + mod) % mod;
  if (d * 2 === mod) return `${d}°`;
  return d * 2 < mod ? `${d}° searah jarum jam` : `${mod - d}° berlawanan arah jarum jam`;
};
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/* ----------------------------------------------------------------- series */

type Family = 'rotate' | 'alternate' | 'step' | 'repeat';
const SERIES_FAMILIES: Record<Family, string> = {
  rotate: 'Berputar tetap',
  alternate: 'Langkah bergantian',
  step: 'Bertambah atau berkurang',
  repeat: 'Berulang',
};
const FAMILIES_OF: Record<ArtProp['kind'], Family[]> = { angle: ['rotate', 'alternate'], count: ['step', 'alternate', 'repeat'], pick: ['repeat'] };

interface Track {
  prop: ArtProp;
  values: number[];
  family: Family;
  param: string;
  rule: string;
  /** The value reached by going the other way, or by using the other of two steps. */
  slip?: { value: number; why: string };
}

/** One property's values over n terms by a rule of the family; null when it does not fit in its range. */
function makeTrack(p: ArtProp, family: Family, n: number, m: number, d: Difficulty, r: Rand): Track | null {
  const vals = artValues(p);
  const run = (stepAt: (i: number) => number): number[] | null => {
    for (const start of shuffled(vals, r)) {
      const out = [start];
      for (let i = 1; i < n; i++) out.push(artValue(p, out[i - 1] + stepAt(i - 1)));
      if (out.every((x) => vals.includes(x))) return out;
    }
    return null;
  };
  if (family === 'rotate') {
    const step = pick(p.mod === 180 ? [45, -45] : d === 'mudah' ? [45, -45, 90, -90] : [45, -45, 90, -90, 135, -135], r);
    const values = run(() => step)!;
    return {
      prop: p,
      values,
      family,
      param: `${step}`,
      rule: `${p.label} berputar ${turnWords(step, p.mod)} setiap langkah`,
      slip: { value: artValue(p, values[m] - 2 * step), why: `${cap(p.label)} diputar ke arah yang terbalik dari gambar sebelumnya` },
    };
  }
  if (family === 'alternate') {
    const [a, b] =
      p.kind === 'angle'
        ? shuffled(p.mod === 180 ? [45, 90, 0] : [45, 90, -45, 135, 180, 0], r)
        : pick(
            [
              [1, 0],
              [0, 1],
              [-1, 0],
              [0, -1],
              [2, -1],
              [-1, 2],
              [2, 1],
              [1, 2],
            ],
            r,
          );
    const values = run((i) => (i % 2 ? b : a));
    if (!values) return null;
    const say = (s: number) => (s === 0 ? 'tetap' : p.kind === 'angle' ? `berputar ${turnWords(s, p.mod)}` : `${s > 0 ? 'bertambah' : 'berkurang'} ${Math.abs(s)}`);
    const own = m % 2 ? a : b;
    const other = m % 2 ? b : a;
    const wrong = artValue(p, values[m] - own + other);
    return {
      prop: p,
      values,
      family,
      param: `${a}/${b}`,
      rule: `${p.label} ${say(a)}, lalu ${say(b)}, bergantian`,
      ...(vals.includes(wrong) ? { slip: { value: wrong, why: `${cap(p.label)} memakai langkah yang salah dari dua langkah yang bergantian` } } : {}),
    };
  }
  if (family === 'step') {
    const step = pick([1, -1], r);
    const values = run(() => step);
    if (!values) return null;
    const over = values[m] + step;
    return {
      prop: p,
      values,
      family,
      param: `${step}`,
      rule: `${p.label} ${step > 0 ? 'bertambah' : 'berkurang'} satu setiap langkah`,
      ...(vals.includes(over) ? { slip: { value: over, why: `${cap(p.label)} maju dua langkah sekaligus` } } : {}),
    };
  }
  // Two or three values in turn; three need six terms to show themselves twice.
  const k = vals.length >= 3 && n >= 6 && chance(0.6, r) ? 3 : 2;
  const cyc = shuffled(vals, r).slice(0, k);
  return {
    prop: p,
    values: Array.from({ length: n }, (_, i) => cyc[i % k]),
    family,
    param: `p${k}`,
    rule: `${p.label} berulang: ${cyc.map((x) => artWord(p, x)).join(', ')}`,
  };
}

function makeArtSeries(id: string, motifs: ArtMotif[], d: Difficulty, r: Rand, want?: string[]): Draft | null {
  const n = d === 'mudah' ? 5 : d === 'sedang' ? randInt(5, 6, r) : 6;
  const m = d !== 'mudah' && chance(0.3, r) ? randInt(2, n - 2, r) : n - 1;
  const motif = pick(motifs, r);
  const base = randomArt(motif, r);
  const usable = (p: ArtProp) => FAMILIES_OF[p.kind].filter((f) => (!want?.length || want.includes(f)) && (d !== 'mudah' || f !== 'alternate' || !!want?.length));
  const goal = d === 'mudah' ? 1 : d === 'sedang' ? 2 : 3;
  const tracks: Track[] = [];
  for (const p of shuffled(propsOf(motif), r)) {
    if (tracks.length === goal || !usable(p).length) continue;
    // A count with too short a range for the rule (four lines cannot grow five times) stays as it is.
    const t = makeTrack(p, pick(usable(p), r), n, m, d, r);
    if (t) tracks.push(t);
  }
  if (!tracks.length || (tracks.length < goal && !want?.length)) return null;
  const cells = Array.from({ length: n }, (_, i) => tracks.reduce((c, t) => withV(c, t.prop.id, t.values[i]), base));
  const key = cells[m];
  const seq = cells.map((c, i) => (i === m ? null : c));
  const lures: Lure[] = tracks.flatMap((t) => [
    { pic: withV(key, t.prop.id, t.values[m - 1]), why: `${cap(t.prop.label)} dianggap sama dengan gambar sebelumnya, padahal ${t.rule}.` },
    ...(t.slip ? [{ pic: withV(key, t.prop.id, t.slip.value), why: `${t.slip.why}; ${t.rule}.` }] : []),
  ]);
  const pool = artPool(key, lures, r);
  const cands = [...lures.map((l) => l.pic), ...pool];
  const v = judgeSeries<Pic>(seq, [key, ...cands], 0, termFeats);
  if (!v.defensible[0] || v.reason?.startsWith('K2')) return null;
  const supported = new Set(cands.filter((_, i) => v.defensible[i + 1]).map(picKey));
  const chosen = chooseOptions(key, lures, pool, r, (p) => supported.has(picKey(p)));
  if (!chosen) return null;
  const final = judgeSeries<Pic>(seq, chosen.options, chosen.answerIdx, termFeats);
  if (!final.ok) return null;
  const word = (t: Track, i: number) => artWord(t.prop, t.values[i]);
  return {
    stem: stemFor(m === n - 1 ? 'series' : 'series-mid', r),
    figure: { layout: 'series', cells: seq },
    options: chosen.options,
    answerIdx: chosen.answerIdx,
    rationales: chosen.rationales,
    meta: {
      families: [...new Set(tracks.map((t) => t.family))],
      signature: `${id}|${motif}|${tracks
        .map((t) => `${t.prop.id}:${t.family}:${t.param}`)
        .sort()
        .join('|')}`,
      complexity: final.complexity + +(m !== n - 1),
      tracks: tracks.map((t) => ({ label: t.prop.label, values: t.values.map((_, i) => `${i === m ? '? = ' : ''}${word(t, i)}`) })),
    },
    explanation: (ans) =>
      `Pola:\n${tracks.map((t) => `• ${cap(t.rule)}.`).join('\n')}\n\n${tracks
        .map((t) => `${cap(t.prop.label)}: ${t.values.map((_, i) => (i === m ? '?' : word(t, i))).join(' → ')}`)
        .join('\n')}\n\nJadi gambar ke-${m + 1}: ${describePic(key)} (${ans}).`,
  };
}

/* --------------------------------------------------------------- analogies */

/** What the shared properties are called when the two pairs are different motifs. */
const KIN_LABEL: Record<string, string> = { dir: 'arah', sense: 'lengkungan', n: 'jumlah helai atau lilitan', tip: 'ujung' };

/** How a picture is turned: its angles and the sense of its bend, as mirrored left-right (`about` 0) or top-bottom (180). */
const pose = (c: ArtCell, about?: number) =>
  propsOf(c.motif)
    .filter((p) => p.kind === 'angle' || p.id === 'sense')
    .map((p) => `${p.id}:${about === undefined ? artValue(p, c.v[p.id]) : p.id === 'sense' ? 1 - c.v.sense : artValue(p, about - c.v[p.id])}`)
    .join();
/** Whether a : b can also be read as a mirror image, and that reading gives c something other than d. */
export const mirrorReading = (a: ArtCell, b: ArtCell, c: ArtCell, d: ArtCell) => pose(a) !== pose(b) && [0, 180].some((ax) => pose(a, ax) === pose(b) && pose(c, ax) !== pose(d));

function makeArtAnalogy(id: string, cross: boolean, d: Difficulty, r: Rand): Draft | null {
  const [m1, m2] = cross ? shuffled(KIN, r) : Array<ArtMotif>(2).fill(pick(ART_MOTIFS, r));
  const A = randomArt(m1, r);
  let C = randomArt(m2, r);
  const props = shuffled(propsOf(m1), r).slice(0, d === 'mudah' ? 1 : d === 'sedang' ? 2 : 3);
  const label = (p: ArtProp) => (cross ? KIN_LABEL[p.id] : p.label);
  const changes: { p: ArtProp; id: string; to: (c: ArtCell) => number; rule: string; sig: string; back?: number }[] = [];
  for (const p of props) {
    if (p.kind === 'pick') {
      // A choice becomes another one: both first pictures have it alike, so the change is shown, not guessed.
      const to = pick(
        artValues(p).filter((x) => x !== A.v[p.id]),
        r,
      );
      C = withV(C, p.id, A.v[p.id]);
      changes.push({ p, id: p.id, to: () => to, rule: `${label(p)} berubah dari ${artWord(p, A.v[p.id])} menjadi ${artWord(p, to)}`, sig: `${A.v[p.id]}>${to}` });
    } else if (p.kind === 'angle') {
      const s = pick(p.mod === 180 ? [45, 90, 135] : d === 'mudah' ? [90, 180, 270] : [45, 90, 135, 180, 225, 270, 315], r);
      changes.push({ p, id: p.id, to: (c) => artValue(p, c.v[p.id] + s), rule: `${label(p)} berputar ${turnWords(s, p.mod)}`, sig: `${s}`, back: -s });
    } else {
      const s = pick(d === 'mudah' ? [1, -1] : [1, -1, 2, -2], r);
      changes.push({ p, id: p.id, to: (c) => c.v[p.id] + s, rule: `${label(p)} ${s > 0 ? 'bertambah' : 'berkurang'} ${Math.abs(s)}`, sig: `${s}`, back: -s });
    }
  }
  // Same motif: the second pair starts from a clearly different picture.
  if (!cross && propsOf(m1).filter((p) => A.v[p.id] !== C.v[p.id]).length < 2) return null;
  const apply = (x: ArtCell) => changes.reduce((c, ch) => art(c.motif, { ...c.v, [ch.id]: ch.to(x) }), x);
  const B = apply(A);
  const D = apply(C);
  if (![A, B, C, D].every(validArt) || mirrorReading(A, B, C, D)) return null;
  const lures: Lure[] = [{ pic: C, why: 'Gambar ketiga belum diubah sama sekali.' }];
  for (const ch of changes) {
    if (changes.length > 1) lures.push({ pic: withV(D, ch.id, C.v[ch.id]), why: `Satu perubahan terlewat: ${ch.rule}.` });
    if (ch.back !== undefined) lures.push({ pic: art(D.motif, { ...D.v, [ch.id]: artValue(ch.p, C.v[ch.id] + ch.back) }), why: `Perubahannya terbalik; seharusnya ${ch.rule}.` });
  }
  if (cross && validArt({ motif: m1, v: D.v }))
    lures.push({ pic: art(m1, { ...D.v }), why: 'Perubahannya benar, tetapi bentuknya mengikuti pasangan pertama. Yang disalin aturannya, bukan bentuknya.' });
  const okLures = lures.filter((l) => validArt(l.pic as ArtCell));
  const pool = artPool(D, okLures, r);
  const cands = [...okLures.map((l) => l.pic), ...pool];
  const v = judgeAnalogy<Pic>([[A, B]], C, [D, ...cands], 0, picFeats);
  if (!v.defensible[0]) return null;
  const supported = new Set(cands.filter((_, i) => v.defensible[i + 1]).map(picKey));
  const chosen = chooseOptions(D, okLures, pool, r, (p) => supported.has(picKey(p)));
  if (!chosen) return null;
  const final = judgeAnalogy<Pic>([[A, B]], C, chosen.options, chosen.answerIdx, picFeats);
  if (!final.ok) return null;
  return {
    stem: stemFor('analogy', r),
    figure: { layout: 'analogy', cells: [A, B, C, null] },
    options: chosen.options,
    answerIdx: chosen.answerIdx,
    rationales: chosen.rationales,
    meta: {
      families: [...new Set(changes.map((c) => (c.p.kind === 'angle' ? 'rotate' : c.p.kind === 'count' ? 'step' : 'toggle')))],
      signature: `${id}|${cross ? 'lintas' : m1}|${changes
        .map((c) => `${c.id}:${c.sig}`)
        .sort()
        .join('|')}`,
      complexity: final.complexity + changes.length + +cross,
    },
    explanation: (ans) =>
      `Dari gambar 1 ke gambar 2:\n${changes.map((c) => `• ${cap(c.rule)}.`).join('\n')}\n\n${
        cross ? 'Bentuk gambar 3 berbeda, tetapi perubahannya sama.' : 'Terapkan perubahan yang sama pada gambar 3.'
      } Hasilnya: ${describePic(D)} (${ans}).`,
  };
}

const verifyArtAnalogy = (q: Question) => {
  const [a, b, c] = (q.figure?.cells ?? []) as ArtCell[];
  return verifyAnalogy(q) && !mirrorReading(a, b, c, q.options.find((o) => o.label === q.answer)!.figure as ArtCell);
};

/* ---------------------------------------------------------------- matrices */

type Place = 'row' | 'col' | 'latin' | 'latin2';
const placeIdx = (p: Place, i: number, j: number) => (p === 'row' ? i : p === 'col' ? j : p === 'latin' ? (i + j) % 3 : (2 * i + j) % 3);
const placesFor = (d: Difficulty, r: Rand): Place[] =>
  shuffled<Place>(
    d === 'mudah'
      ? ['row', 'col']
      : d === 'sedang'
        ? [pick(['row', 'col'] as const, r), 'latin']
        : ['latin', 'latin2', ...(chance(0.6, r) ? [pick(['row', 'col'] as const, r)] : [])],
    r,
  );

function makeArtMatrix(id: string, mixed: boolean, d: Difficulty, r: Rand): Draft | null {
  const motif = pick(mixed ? KIN : ART_MOTIFS, r);
  const places = placesFor(d, r);
  const base = randomArt(motif, r);
  // With mixed motifs, which motif it is follows the first place; the rest are shared properties.
  const motifs = shuffled(KIN, r);
  const motifPlace = mixed ? places.shift()! : null;
  // Three values each, all of which every motif of the grid can show.
  const range = (p: ArtProp) => (mixed ? KIN.map((k) => artValues(propOf(k, p.id))).reduce((a, b) => a.filter((x) => b.includes(x))) : artValues(p));
  const props = shuffled(
    propsOf(motif).filter((p) => range(p).length >= 3),
    r,
  ).slice(0, places.length);
  if (props.length < places.length) return null;
  const rules = props.map((p, k) => ({ p, place: places[k], vals: shuffled(range(p), r).slice(0, 3) }));
  if (mixed) base.v.n = pick([2, 3, 4], r);
  const cell = (i: number, j: number): ArtCell =>
    art(motifPlace ? motifs[placeIdx(motifPlace, i, j)] : motif, { ...base.v, ...Object.fromEntries(rules.map((x) => [x.p.id, x.vals[placeIdx(x.place, i, j)]])) });
  const cells = [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => cell(i, j)));
  if (!cells.every(validArt)) return null;
  const key = cells[8];
  const visible = [...cells.slice(0, 8), null];
  const label = (p: ArtProp) => (mixed ? KIN_LABEL[p.id] : p.label);
  const said = (place: Place) =>
    place === 'row' ? 'sama dalam setiap baris' : place === 'col' ? 'sama dalam setiap kolom' : 'muncul masing-masing sekali di setiap baris dan kolom';
  const clash = (place: Place) =>
    place === 'row' ? 'tidak sama dengan baris ketiga' : place === 'col' ? 'tidak sama dengan kolom ketiga' : 'sudah dipakai di baris atau kolom yang sama';
  const lures: Lure[] = [
    ...rules.flatMap((x) =>
      x.vals.filter((y) => y !== key.v[x.p.id]).map((y) => ({ pic: withV(key, x.p.id, y), why: `${cap(label(x.p))} "${artWord(x.p, y)}" ${clash(x.place)}.` })),
    ),
    ...(motifPlace ? motifs.filter((k) => k !== key.motif).map((k) => ({ pic: art(k, { ...key.v }), why: `Bentuk ${ART[k].name.toLowerCase()} ${clash(motifPlace)}.` })) : []),
  ].filter((l) => validArt(l.pic));
  const pool = artPool(key, lures, r);
  const cands = [...lures.map((l) => l.pic), ...pool];
  const v = judgeMatrix<Pic>(visible, [key, ...cands], 0, picFeats);
  if (!v.defensible[0]) return null;
  const supported = new Set(cands.filter((_, i) => v.defensible[i + 1]).map(picKey));
  const chosen = chooseOptions(key, lures, pool, r, (p) => supported.has(picKey(p)));
  if (!chosen) return null;
  const final = judgeMatrix<Pic>(visible, chosen.options, chosen.answerIdx, picFeats);
  if (!final.ok) return null;
  const all = [...(motifPlace ? [motifPlace] : []), ...rules.map((x) => x.place)];
  return {
    stem: stemFor('matrix', r),
    figure: { layout: 'matrix', cells: visible },
    options: chosen.options,
    answerIdx: chosen.answerIdx,
    rationales: chosen.rationales,
    meta: {
      families: [...new Set(all.map((p) => (p.startsWith('latin') ? 'latin' : p)))],
      signature: `${id}|${motifPlace ? `bentuk:${motifPlace}` : motif}|${rules
        .map((x) => `${x.p.id}:${x.place}`)
        .sort()
        .join('|')}`,
      complexity: final.complexity + 1,
    },
    explanation: (ans) =>
      `Pola:\n${[
        ...(motifPlace ? [`• Bentuk (${motifs.map((k) => ART[k].name.toLowerCase()).join(', ')}) ${said(motifPlace)}.`] : []),
        ...rules.map((x) => `• ${cap(label(x.p))} (${x.vals.map((y) => artWord(x.p, y)).join('; ')}) ${said(x.place)}.`),
      ].join('\n')}\n\nJadi gambar di baris ketiga, kolom ketiga: ${describePic(key)} (${ans}).`,
  };
}

/* ------------------------------------------------- matrix of overlaid curls */

type Op = 'union' | 'xor' | 'and' | 'minus';
const OPS: Record<Op, { name: string; apply: (a: number[], b: number[]) => number[] }> = {
  union: { name: 'semua garis kotak pertama dan kedua digabung', apply: (a, b) => [...new Set([...a, ...b])] },
  xor: { name: 'garis yang ada di kedua kotak hilang, sisanya digabung', apply: (a, b) => [...a.filter((x) => !b.includes(x)), ...b.filter((x) => !a.includes(x))] },
  and: { name: 'hanya garis yang ada di kedua kotak yang tersisa', apply: (a, b) => a.filter((x) => b.includes(x)) },
  minus: { name: 'garis kotak kedua dihapus dari kotak pertama', apply: (a, b) => a.filter((x) => !b.includes(x)) },
};
const ALL_OPS = Object.keys(OPS) as Op[];
const curls = (parts: number[]): CurlsCell => ({ kind: 'curls', parts: [...new Set(parts)].sort((a, b) => a - b) });
const partsKey = (parts: number[]) => picKey(curls(parts));

/** What the "?" (last cell) can be: by each operation that explains both full rows, or both full columns. */
function curlAnswers(cells: number[][]): { op: Op; by: 'baris' | 'kolom'; key: string }[] {
  const out: { op: Op; by: 'baris' | 'kolom'; key: string }[] = [];
  for (const op of ALL_OPS) {
    const f = OPS[op].apply;
    const holds = (a: number, b: number, c: number) => partsKey(f(cells[a], cells[b])) === partsKey(cells[c]);
    if (holds(0, 1, 2) && holds(3, 4, 5)) out.push({ op, by: 'baris', key: partsKey(f(cells[6], cells[7])) });
    if (holds(0, 3, 6) && holds(1, 4, 7)) out.push({ op, by: 'kolom', key: partsKey(f(cells[2], cells[5])) });
  }
  return out;
}

function makeCurlsMatrix(d: Difficulty, r: Rand, want?: string[]): Draft | null {
  const ops = (d === 'mudah' ? (['union', 'xor', 'and'] as Op[]) : ALL_OPS).filter((o) => !want?.length || want.includes(o));
  const op = pick(ops.length ? ops : ALL_OPS.filter((o) => want!.includes(o)), r);
  if (!op) return null;
  const k = d === 'mudah' ? randInt(3, 4, r) : d === 'sedang' ? randInt(4, 5, r) : randInt(5, 6, r);
  // Hairs only at first; arcs around them join in at the higher levels.
  const from = Array.from({ length: d === 'mudah' ? 8 : CURL_PARTS }, (_, i) => i);
  const row = () => {
    const a = shuffled(from, r).slice(0, k);
    const shared = a.slice(0, op === 'and' ? randInt(2, 3, r) : randInt(1, 2, r));
    const b = [
      ...shared,
      ...shuffled(
        from.filter((x) => !a.includes(x)),
        r,
      ),
    ].slice(0, k);
    return [a, b, OPS[op].apply(a, b)];
  };
  const cells = [row(), row(), row()].flat();
  if (cells.some((c) => c.length < 2)) return null;
  const key = cells[8];
  const answers = curlAnswers(cells);
  if (answers.length !== 1 || answers[0].op !== op) return null;
  const [a, b] = [cells[6], cells[7]];
  const lures: Lure[] = [
    ...ALL_OPS.filter((o) => o !== op).map((o) => ({ pic: curls(OPS[o].apply(a, b)), why: `Ini hasil bila ${OPS[o].name}; dua baris pertama menunjukkan aturan lain.` })),
    { pic: curls(a), why: 'Ini isi kotak pertama saja.' },
    { pic: curls(b), why: 'Ini isi kotak kedua saja.' },
  ];
  const toggle = (parts: number[]) => {
    const s = pick(from, r);
    return curls(parts.includes(s) ? parts.filter((x) => x !== s) : [...parts, s]);
  };
  const pool: Pic[] = Array.from({ length: 12 }, () => toggle(key));
  const chosen = chooseOptions(curls(key), lures, pool, r, (p) => (p as CurlsCell).parts.length === 0);
  if (!chosen) return null;
  return {
    stem: pick(
      [
        'Pada setiap baris, kotak ketiga dibentuk dari kotak pertama dan kotak kedua dengan aturan yang sama. Gambar manakah yang tepat untuk mengisi tanda tanya?',
        'Lengkapi susunan 3 × 3 berikut. Di setiap baris, dua kotak pertama menentukan kotak ketiga. Gambar manakah yang tepat untuk tanda tanya?',
      ],
      r,
    ),
    figure: { layout: 'matrix', cells: [...cells.slice(0, 8).map(curls), null] },
    options: chosen.options,
    answerIdx: chosen.answerIdx,
    rationales: chosen.rationales,
    meta: { families: [op], signature: `curls-matrix|${op}|${k}`, complexity: { union: 1, xor: 3, and: 2, minus: 3 }[op] + { mudah: 0, sedang: 1, sulit: 3 }[d] },
    explanation: (ans) =>
      `Aturan setiap baris: ${OPS[op].name}. Baris pertama dan kedua sama-sama mengikutinya.\n\nTerapkan pada baris ketiga: ${describePic(curls(key))} (${ans}).`,
  };
}

function verifyCurls(q: Question): boolean {
  const cells = (q.figure?.cells ?? []).slice(0, 8).map((c) => (c as CurlsCell).parts);
  if (q.figure?.cells.length !== 9 || cells.some((c) => !c)) return false;
  const want = new Set(curlAnswers(cells).map((x) => x.key));
  return want.size === 1 && q.options.filter((o) => want.has(picKey(o.figure!))).length === 1 && want.has(picKey(q.options.find((o) => o.label === q.answer)!.figure!));
}

/* ---------------------------------------------------------------- recipes */

const LEVELS: Difficulty[] = ['mudah', 'sedang', 'sulit'];
const series = (id: string, name: string, about: string, motifs: ArtMotif[]): Archetype => {
  const kinds = new Set(motifs.flatMap((m) => propsOf(m).flatMap((p) => FAMILIES_OF[p.kind])));
  return {
    id,
    topic: 'Deret Figural',
    name,
    about,
    families: (Object.keys(SERIES_FAMILIES) as Family[]).filter((f) => kinds.has(f)).map((f) => ({ id: f, name: SERIES_FAMILIES[f] })),
    levels: LEVELS,
    make: (d, r, want) => makeArtSeries(id, motifs, d, r, want),
    verify: verifySeries(),
  };
};

export const CURVE_ARCHETYPES: Archetype[] = [
  series('hair-series', 'Deret rambut dan bulu', 'Helai garis melengkung diputar, dibalik lengkungannya, ditambah, atau diberi titik di ujungnya.', ['rambut', 'bulu']),
  series('spiral-series', 'Deret spiral dan pusaran', 'Lilitan bertambah, ujungnya berputar, dan arah pusarannya bisa berbalik.', ['spiral', 'pusaran']),
  series('rings-series', 'Deret cincin bercelah', 'Tiga cincin seperti labirin; celah setiap cincin berputar dengan langkahnya sendiri.', ['cincin']),
  series('grain-series', 'Deret gelombang dan serat', 'Garis bergelombang dan gumpalan berserat yang miring, berputar, dan ditumbuhi rambut.', ['gelombang', 'serat']),
  series('growth-series', 'Deret ranting dan mata', 'Ranting menumbuhkan daun di dua sisi; mata melirik dan bulu matanya bertambah.', ['ranting', 'mata']),
  {
    id: 'curve-analogy',
    topic: 'Analogi Figural',
    name: 'Analogi garis lengkung',
    about: 'Rambut, pusaran, cincin, ranting, dan bentuk lain berubah; terapkan perubahan yang sama pada gambar ketiga.',
    families: [],
    levels: LEVELS,
    make: (d, r) => makeArtAnalogy('curve-analogy', false, d, r),
    verify: verifyArtAnalogy,
  },
  {
    id: 'cross-analogy',
    topic: 'Analogi Figural',
    name: 'Analogi lintas bentuk',
    about: 'Aturan dari satu bentuk (misalnya rambut) dipindahkan ke bentuk lain (misalnya spiral).',
    families: [],
    levels: LEVELS,
    make: (d, r) => makeArtAnalogy('cross-analogy', true, d, r),
    verify: verifyArtAnalogy,
  },
  {
    id: 'curve-matrix',
    topic: 'Matriks Figural',
    name: 'Matriks garis lengkung',
    about: 'Satu bentuk lengkung dalam sembilan kotak; arah, jumlah, dan ujungnya mengikuti baris atau kolom.',
    families: [],
    levels: LEVELS,
    make: (d, r) => makeArtMatrix('curve-matrix', false, d, r),
    verify: verifyMatrix,
  },
  {
    id: 'mixed-matrix',
    topic: 'Matriks Figural',
    name: 'Matriks campuran bentuk',
    about: 'Rambut, spiral, dan bulu bercampur; bentuknya punya aturan, begitu pula arah dan jumlahnya.',
    families: [],
    levels: LEVELS,
    make: (d, r) => makeArtMatrix('mixed-matrix', true, d, r),
    verify: verifyMatrix,
  },
  {
    id: 'curls-matrix',
    topic: 'Matriks Figural',
    name: 'Matriks gabungan helai',
    about: 'Kotak ketiga adalah hasil menumpuk dua kotak pertama: digabung, yang sama hilang, atau hanya yang sama tersisa.',
    families: [
      { id: 'union', name: 'Digabung' },
      { id: 'xor', name: 'Garis sama hilang' },
      { id: 'and', name: 'Hanya garis sama' },
      { id: 'minus', name: 'Dikurangi' },
    ],
    levels: LEVELS,
    make: (d, r, want) => makeCurlsMatrix(d, r, want),
    verify: (q) => verifyDistinct(q) && verifyCurls(q),
  },
];
