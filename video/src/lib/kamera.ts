import { Easing } from 'remotion';

/** Titik layar (px CSS, layar 1280 x 800) yang berada di tengah bingkai, perbesarannya, dan kemiringan laptop. */
export interface Pose {
  x: number;
  y: number;
  s: number;
  /** Letak titik fokus di bingkai, px dari atas. */
  cy: number;
  rx: number;
  ry: number;
}
/** Kamera bergerak dari frame `dari` sampai `ke` menuju `pose`, lalu melayang pelan sampai gerak berikutnya. */
export type Gerak = [dari: number, ke: number, pose: Pose];

export const pose = (x: number, y: number, s: number, lain: Partial<Pose> = {}): Pose => ({ x, y, s, cy: s < 1 ? 850 : 910, rx: 0, ry: 0, ...lain });

const halus = Easing.bezier(0.58, 0, 0.2, 1);
const campurAngka = (a: number, b: number, t: number) => a + (b - a) * t;

/** Zoom geometris di sekitar satu titik tetap, supaya lajunya terasa rata di mata. */
const campur = (a: Pose, b: Pose, t: number): Pose => {
  const e = halus(t);
  const s = a.s * (b.s / a.s) ** e;
  const u = Math.abs(b.s - a.s) > 0.02 ? (s - a.s) / (b.s - a.s) : e;
  return {
    s,
    x: campurAngka(a.x * a.s, b.x * b.s, u) / s,
    y: campurAngka(a.y * a.s, b.y * b.s, u) / s,
    cy: campurAngka(a.cy, b.cy, e),
    rx: campurAngka(a.rx, b.rx, e),
    ry: campurAngka(a.ry, b.ry, e),
  };
};
const melayang = (p: Pose, frame: number): Pose => {
  const t = Math.min(Math.max(frame, 0) / 30, 5);
  return { ...p, s: p.s * (1 + 0.012 * t), ry: p.ry * (1 - 0.06 * t) };
};

export const kameraPada = (frame: number, awal: Pose, gerak: Gerak[]): Pose => {
  let p = awal;
  let sejak = 0;
  for (const [dari, ke, tuju] of gerak) {
    if (frame <= dari) break;
    if (frame < ke) return campur(melayang(p, dari - sejak), tuju, (frame - dari) / (ke - dari));
    p = tuju;
    sejak = ke;
  }
  return melayang(p, frame - sejak);
};
