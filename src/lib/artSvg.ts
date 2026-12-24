import type { ArtCell, CurlsCell } from '../domain/types';

/*
 * Drawings for the curved pictures (domain/art.ts), as the inside of a 100×100 box. Everything is
 * plain paths, without clip paths or patterns, so print and Word exports show the same picture.
 */

type P = [number, number];
const f1 = (n: number) => +n.toFixed(2);
const rad = (deg: number) => (deg * Math.PI) / 180;
/** A point at a direction (degrees clockwise from up) and distance from the centre. */
const at = (deg: number, r: number, c: P = [50, 50]): P => [c[0] + r * Math.sin(rad(deg)), c[1] - r * Math.cos(rad(deg))];
const poly = (ps: P[]) => ps.map(([x, y], i) => `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`).join('');
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** n places spread evenly from a to b; the middle when there is one. */
const spread = (n: number, a: number, b: number) => range(n).map((i) => (n === 1 ? (a + b) / 2 : a + ((b - a) * i) / (n - 1)));

const stroke = (d: string, color: string, w = 2.4) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const disc = ([x, y]: P, r: number, color: string) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${color}"/>`;
const ring = ([x, y]: P, r: number, color: string, w = 2) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="none" stroke="${color}" stroke-width="${w}"/>`;

/** A line's end: plain, a black dot, or a ring. */
const tip = (kind: number, p: P, r: number, color: string) => (kind === 1 ? disc(p, r, color) : kind === 2 ? ring(p, r, color, 1.8) : '');
/** A round middle: empty, black, or its right half black. */
const core = (kind: number, p: P, r: number, color: string) =>
  kind === 1
    ? disc(p, r + 1, color)
    : ring(p, r, color) + (kind === 2 ? `<path d="M${f1(p[0])} ${f1(p[1] - r)}A${r} ${r} 0 0 1 ${f1(p[0])} ${f1(p[1] + r)}Z" fill="${color}"/>` : '');

/** Points along a cubic curve. */
function cubic(a: P, b: P, c: P, d: P, t: number): P {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
}

/** Drawn growing up and bending right, then mirrored for the other sense and turned to its direction. */
const posed = (body: string, dir: number, sense: number) => `<g transform="translate(50 50) rotate(${dir})${sense ? ' scale(-1 1)' : ''}">${body}</g>`;

/** A lock of hair from a parting: the outer hairs are longer and sweep over the inner ones. */
function hair(v: Record<string, number>, color: string): string {
  const body = spread(v.n, 0, 1).map((t) => {
    const x0 = -21 + 25 * t;
    const end: P = [27 - 2 * t, -13 + 31 * t];
    const top = -41 + 42 * t;
    return (
      stroke(`M${f1(x0)} 29C${f1(x0 - 5)} ${f1(top + 4)} ${f1(x0 + 24 - 10 * t)} ${f1(top - 1)} ${f1(end[0])} ${f1(end[1])}`, color, 2.2) +
      tip(v.tip, end, Math.min(4, 15.5 / (v.n - 1)), color)
    );
  });
  return posed(`${stroke('M-27 30H10', color, 4.5)}${body.join('')}`, v.dir, v.sense);
}

function spiral(v: Record<string, number>, color: string): string {
  const s = v.sense ? -1 : 1;
  // The last stretch swings out of the coil, so the end's direction and which way it winds both show at a small size.
  const total = 360 * v.n;
  const swing = 65;
  const line = range(v.n * 45 + 1).map((i) => {
    const a = i * 8;
    const out = Math.max(0, (a - total + swing) / swing);
    return at(v.dir - s * (total - a), 3 + (27 * a) / total + 12 * out ** 1.6);
  });
  return stroke(poly(line), color, 2.6) + tip(v.tip, line[line.length - 1], 5, color);
}

/** A stem that thickens at its root, so which end grows is plain. `lean` stands its root and tip upright. */
const stemMarkup = ([a, b, c, d]: [P, P, P, P], color: string) => {
  const root = range(5).map((i) => cubic(a, b, c, d, i * 0.03));
  return stroke(`M${a.join(' ')}C${b.join(' ')} ${c.join(' ')} ${d.join(' ')}`, color, 2.8) + stroke(poly(root), color, 6.5);
};
const lean = (body: string, deg: number, dx: number) => `<g transform="translate(${dx} 0) rotate(${deg})">${body}</g>`;

/** A feather: a bent shaft with barbs on its outer side. */
function feather(v: Record<string, number>, color: string): string {
  const shaft: [P, P, P, P] = [
    [-8, 38],
    [-14, 8],
    [-4, -20],
    [24, -31],
  ];
  const end = shaft[3];
  const barbs = spread(v.n, 0.2, 0.76).map((t) => {
    const p = cubic(...shaft, t);
    const q = cubic(...shaft, t + 0.02);
    const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    // Out to the left of the shaft's way, leaning forward.
    const go = (deg: number, r: number): P => [p[0] + r * Math.cos(a - rad(deg)), p[1] + r * Math.sin(a - rad(deg))];
    const c = go(95, 13);
    const e = go(52, 23);
    return stroke(`M${f1(p[0])} ${f1(p[1])}Q${f1(c[0])} ${f1(c[1])} ${f1(e[0])} ${f1(e[1])}`, color, 2);
  });
  return posed(lean(`${stemMarkup(shaft, color)}${barbs.join('')}${tip(v.tip, end, 4.5, color)}`, -25, 6), v.dir, v.sense);
}

function whorl(v: Record<string, number>, color: string): string {
  const s = v.sense ? -1 : 1;
  const arms = range(v.n).map((i) => {
    const a = (360 * i) / v.n;
    return stroke(poly(range(13).map((k) => at(a + s * 80 * (k / 12) ** 1.3, 8 + (23 * k) / 12))), color, 2.8);
  });
  return `${arms.join('')}${core(v.core, [50, 50], 7, color)}${disc(at(v.dot, 40), 4.5, color)}`;
}

/** An arc around the centre, clockwise from one direction to another. */
const arc = (r: number, from: number, to: number) => {
  const a = at(from, r);
  const b = at(to, r);
  return `M${f1(a[0])} ${f1(a[1])}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${f1(b[0])} ${f1(b[1])}`;
};

function rings(v: Record<string, number>, color: string): string {
  // Gaps look equally wide on each ring, so none is easier to see.
  const one = (r: number, gap: number, half: number) => stroke(arc(r, gap + half, gap + 360 - half), color, 4).replace('stroke-linecap="round"', 'stroke-linecap="butt"');
  return one(38, v.outer, 17) + one(27, v.middle, 23) + one(16, v.inner, 34) + core(v.core, [50, 50], 7, color);
}

function waves(v: Record<string, number>, color: string): string {
  const L = 31;
  const amp = [7, 6, 5, 4.2, 3.7][v.n - 2];
  const lines = spread(v.n, -(24 + v.n), 24 + v.n).map((y) => {
    const pt = (t: number, k: number): P => [-L + 2 * L * t, y - amp * k];
    const N = v.crest;
    if (v.form === 1) {
      const ps: P[] = [pt(0, 0)];
      for (let i = 0; i < N; i++) ps.push(pt((i + 0.25) / N, 1), pt((i + 0.75) / N, -1));
      return stroke(poly([...ps, pt(1, 0)]), color, 2.3);
    }
    if (v.form === 2) {
      const ps: P[] = [pt(0, 0)];
      for (let i = 0; i < N; i++) ps.push(pt(i / N, 1), pt((i + 0.5) / N, 1), pt((i + 0.5) / N, -1), pt((i + 1) / N, -1));
      return stroke(poly([...ps, pt(1, 0)]), color, 2.3);
    }
    return stroke(poly(range(24 * N + 1).map((i) => pt(i / (24 * N), Math.sin((2 * Math.PI * i) / 24)))), color, 2.3);
  });
  return posed(lines.join(''), v.dir, 0);
}

/** The lump's outline around its centre: narrow towards up, wider and uneven below. */
function lumpAt(deg: number): number {
  const a = rad(deg);
  return 25 + 11 * Math.max(0, Math.cos(a)) ** 9 - 3 * Math.max(0, Math.cos(a)) + 1.6 * Math.sin(3 * a + 0.6);
}

function grain(v: Record<string, number>, color: string): string {
  const outline = poly(range(73).map((i) => at(i * 5, lumpAt(i * 5), [0, 0])));
  const hairs = spread(v.n, v.n === 1 ? 0 : -9 - 4 * v.n, v.n === 1 ? 0 : 9 + 4 * v.n).map((a) => {
    const p = at(a * 0.55, lumpAt(a * 0.55), [0, 0]);
    const q = at(a * 0.75 + 4, 38, [0, 0]);
    const e = at(a + 3, 45, [0, 0]);
    return stroke(`M${f1(p[0])} ${f1(p[1])}Q${f1(q[0])} ${f1(q[1])} ${f1(e[0])} ${f1(e[1])}`, color, 1.9);
  });
  // Grain: bent lines across the lump, cut at its edge and around the knot by leaving points out.
  const turn = rad(v.grain - v.dir);
  const parts: string[] = [];
  for (let y = -35; y <= 35; y += 7) {
    let run: P[] = [];
    const flush = () => {
      if (run.length > 2) parts.push(stroke(poly(run), color, 1.5));
      run = [];
    };
    for (let x = -40; x <= 40; x += 1) {
      const w = y + 2.4 * Math.sin(x / 7);
      const p: P = [x * Math.cos(turn) - w * Math.sin(turn), x * Math.sin(turn) + w * Math.cos(turn)];
      const r = Math.hypot(...p);
      const deg = (Math.atan2(p[0], -p[1]) * 180) / Math.PI;
      if (r < lumpAt(deg) - 2.5 && r > 10.5) run.push(p);
      else flush();
    }
    flush();
  }
  return posed(`${stroke(`${outline}Z`, color, 2.8)}${parts.join('')}<g transform="rotate(${-v.dir})">${core(v.core, [0, 0], 7, color)}</g>${hairs.join('')}`, v.dir, 0);
}

/** A twig: a bent stem with leaves on the outer and the inner side of the bend. */
function twig(v: Record<string, number>, color: string): string {
  const stem: [P, P, P, P] = [
    [-10, 40],
    [-18, 6],
    [-4, -24],
    [26, -32],
  ];
  const leaves = (n: number, side: 1 | -1, from: number, to: number, len: number) =>
    spread(n, from, to).map((t) => {
      const p = cubic(...stem, t);
      const q = cubic(...stem, t + 0.02);
      const a = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
      return `<path transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(a - side * 58)})" d="M0 0Q${len * 0.45} -6.5 ${len} 0Q${len * 0.45} 6.5 0 0Z" fill="${color}"/>`;
    });
  const body = [stemMarkup(stem, color), ...leaves(v.out, 1, 0.2, 0.84, 17), ...leaves(v.in, -1, 0.26, 0.86, 15)].join('');
  return posed(lean(body, -26.5, 5), v.dir, v.sense);
}

function eye(v: Record<string, number>, color: string): string {
  const lid = (t: number): P => cubic([10, 52], [30, 24], [70, 24], [90, 52], t);
  const lashes = spread(v.n, 0.12, 0.88).map((t) => {
    const p = lid(t);
    const lean = (t - 0.5) * 2;
    return stroke(`M${f1(p[0])} ${f1(p[1])}Q${f1(p[0] + lean * 2)} ${f1(p[1] - 11)} ${f1(p[0] + lean * 11)} ${f1(p[1] - 17 + Math.abs(lean) * 4)}`, color, 2.8);
  });
  const bags = range(v.bag).map((i) => {
    const y = 75 + i * 5.5;
    const w = 24 - i * 4;
    return stroke(`M${50 - w} ${y}Q50 ${y + 7} ${50 + w} ${y}`, color, 1.9);
  });
  const c = at(v.look, 1, [0, 0]);
  const ball: P = [50 + c[0] * 15, 51 + c[1] * 8];
  return `${stroke('M10 52C30 24 70 24 90 52C70 76 30 76 10 52Z', color, 2.8)}${lashes.join('')}${core(v.core, ball, 8.5, color)}${bags.join('')}`;
}

const DRAW = { rambut: hair, spiral, bulu: feather, pusaran: whorl, cincin: rings, gelombang: waves, serat: grain, ranting: twig, mata: eye };

export const artMarkup = (c: ArtCell, color: string) => DRAW[c.motif](c.v, color);

/** Hairs bending from the centre and arcs around them; a faint dot marks the centre. */
export function curlsMarkup(c: CurlsCell, color: string): string {
  const body = c.parts.map((p) =>
    p < 8
      ? stroke(poly(range(13).map((k) => at(p * 45 - 42 + 42 * (k / 12) ** 0.8, 4 + (25 * k) / 12))), color, 3)
      : stroke(arc(39, (p - 8) * 45 - 17, (p - 8) * 45 + 17), color, 3.4),
  );
  return `<circle cx="50" cy="50" r="2" fill="${color}" fill-opacity="0.35"/>${body.join('')}`;
}
