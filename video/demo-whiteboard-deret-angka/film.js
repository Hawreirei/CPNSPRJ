// Deret Angka · Whiteboard Explainer · 10 s, 1080×1920, no voice. See TREATMENT.md.
// Content: src/data/trikTiu.ts, Deret Angka try-it question: 3, 4, 7, 12, 19, 28, … → 39 (checked by mathjs there).
import * as W from './engine/wb.js';
import { mulberry } from '/core/lib.js';

const INK = { black: '#23262c', blue: '#2259BD', orange: '#d97757' };
export const DUR = 10;

export async function build() {
  await W.loadFont('tech', 'fonts/EMSTech.json');
  const tl = new W.Timeline();
  const K = new W.Pen('black', INK.black, { park: [1330, 2150] });
  const B = new W.Pen('blue', INK.blue, { park: [1380, 1350] });
  const O = new W.Pen('orange', INK.orange, { park: [1300, 2350] });
  const T = W.text;

  // ── layout (world units; zoom 1 ≈ screen px)
  const SEQ = ['3', '4', '7', '12', '19', '28'];
  const X = [0, 1, 2, 3, 4, 5, 6].map(i => 1200 + (i - 3) * 156 + (i === 6 ? 16 : 0));   // seven slots, the last one is "?"
  const Y = 1500, YD = 1650, Y2 = 1782;                                // numbers, first differences, second differences
  const MID = i => (X[i] + X[i + 1]) / 2;
  const DIFF = [1, 3, 5, 7, 9];

  // faint ghosts of earlier lessons
  const ghosts = [], g = mulberry(31);
  const words = ['x = 4', 'PR hal. 12', 'TWK', 'senin', '→ 20', 'ok!', '½', 'q.3'];
  for (let i = 0; i < 16; i++) {
    const x = 500 + g() * 1400, y = 700 + g() * 1700;
    if (Math.abs(y - 1600) < 330 && x > 650 && x < 1750) continue;     // keep the lesson area clean
    ghosts.push(...T(words[i % words.length], x, y, { h: 44 + g() * 30, w: 11, alpha: .05 + g() * .04, color: g() < .3 ? '#8aa0c8' : '#9aa0a8' }));
  }
  ghosts.push(W.circle(1820, 2250, 90, { w: 11, alpha: .05, color: '#9aa0a8' }));

  // ── 0.10 the question mark comes first (hook), close
  tl.draw(O, T('?', X[6], Y, { h: 104, align: 'center' }), 0.05, { by: 0.42 });
  // ── 0.6–1.85 the sequence, black, while the camera pulls back
  let t = 0.62;
  SEQ.forEach((s, i) => {
    const num = T(s, X[i], Y, { h: 78, align: 'center' });
    const comma = T(',', X[i] + num.width / 2 + 4, Y, { h: 78 });
    tl.cue(t + 0.02, 'num', { i });
    t = tl.draw(K, [num, comma], t + 0.02, { by: t + 0.2 });
  });
  // ── title
  tl.draw(K, T('DERET ANGKA', 1200, 880, { h: 76, align: 'center' }), 1.95, { by: 2.6 });
  // ── 2.1–4.0 first differences, blue: an arc under each pair, then the step
  t = 2.12;
  DIFF.forEach((d, i) => {
    const x0 = X[i] + 20, x1 = X[i + 1] - 20, m = MID(i);
    tl.cue(t, 'note', { k: i });
    t = tl.draw(B, W.curve([[x0, 1532], [m, 1592], [x1, 1532]], { w: 8 }), t, { by: t + 0.13 });
    t = tl.draw(B, T('+' + d, m, YD, { h: 50, align: 'center' }), t + 0.02, { by: t + 0.22 });
    t += 0.02;
  });
  // ── 4.0–5.3 second differences, orange: always +2
  t = 4.05;
  for (let i = 0; i < 4; i++) {
    tl.cue(t, 'wood', { k: i });
    t = tl.draw(O, W.curve([[MID(i) + 14, 1676], [X[i + 1], 1708], [MID(i + 1) - 14, 1676]], { w: 7 }), t, { by: t + 0.11 });
    t = tl.draw(O, T('+2', X[i + 1], Y2, { h: 44, align: 'center' }), t + 0.02, { by: t + 0.2 });
    t += 0.01;
  }
  const box = W.roundRect(X[1] - 62, 1720, X[4] - X[1] + 124, 82, 30, { w: 7 });
  t = tl.draw(O, box, t + 0.04, { by: t + 0.36 });
  // hint line, blue, while the orange pen boxes the pattern
  const hint = T('selisih → selisih lagi', 1226, 1915, { h: 38, align: 'right' });
  tl.draw(B, hint, 4.08, { by: 4.9 });
  // ── 5.6–6.9 carry the pattern: one more +2, so the next step is +11, which reaches "?"
  t = Math.max(5.62, t + 0.06); tl.cue(t, 'wood', { k: 4 });
  t = tl.draw(O, W.curve([[MID(4) + 14, 1676], [X[5], 1708], [MID(5) - 14, 1676]], { w: 7 }), t, { by: t + 0.14 });
  t = tl.draw(O, T('+2', X[5], Y2, { h: 44, align: 'center' }), t + 0.02, { by: t + 0.24 });
  tl.cue(t + 0.06, 'note', { k: 5 });
  t = tl.draw(O, T('+11', MID(5), YD, { h: 52, align: 'center' }), t + 0.06, { by: t + 0.32 });
  t = tl.draw(O, W.arrow(X[5] + 20, 1532, X[6] - 26, 1546, { w: 8, curve: [MID(5) + 4, 1598], head: 24 }), t + 0.04, { by: t + 0.32 });
  if (t > 7.15) console.warn('carry ends late', t);
  // ── 7.0–7.2 a held breath, then the eraser takes the "?" away
  const erasePath = W.zigzag(X[6] - 34, 1394, 68, 100, 5);
  tl.erase(erasePath, 7.2, 0.55, { width: 66, strength: .96 });
  // ── 7.8–8.9 the answer, circled twice
  tl.cue(7.82, 'answer');
  t = tl.draw(O, T('39', X[6], Y, { h: 84, align: 'center' }), 7.82, { by: 8.38 });
  t = tl.draw(O, W.circle(X[6], 1458, 78, { w: 9, a0: -2.4, lap: .3 }), t + 0.05, { by: t + 0.34 });
  t = tl.draw(O, W.circle(X[6] + 3, 1456, 87, { w: 8, a0: -1.9, lap: .25 }), t + 0.02, { by: t + 0.3 });
  tl.cue(t + 0.12, 'capOn');
  tl.end();

  // ── camera: [t, x, y, zoom, roll, ease]
  const cam = new W.Camera([
    [0, X[6], 1452, 2.3, 0],
    [0.5, X[6] - 6, 1454, 2.2, 0, 'l'],
    [1.15, 1207, 1300, 1.0, 0, 'io'],          // pull back: the question belongs to a sequence (and a title)
    [2.2, 1207, 1310, 1.0, 0, 'l'],
    [2.7, 1207, 1540, 1.04, 0, 'io'],         // tilt down to the first differences
    [4.1, 1207, 1556, 1.04, 0, 'l'],
    [4.6, 1207, 1716, 1.04, -.004, 'io'],     // tilt down again: the differences of the differences
    [5.6, 1207, 1726, 1.04, -.004, 'l'],
    [6.1, 1212, 1640, 1.04, 0, 'io'],         // tilt back up: carry the pattern to the top row
    [6.95, 1214, 1632, 1.04, 0, 'l'],
    [7.25, X[6] - 30, 1532, 1.5, 0, 'io'],    // push into "?"
    [8.85, X[6] - 36, 1528, 1.46, 0, 'l'],
    [9.6, 1236, 1362, 0.84, 0, 'io'],         // pull back: the whole board as one picture
    [10, 1236, 1362, 0.84, 0, 'l'],
  ]);

  const board = new W.Board(tl, { ghosts, W: 2400, H: 3200 });
  for (const P of [K, B, O]) board.objs.push({ draw: (ctx, tt, c) => W.drawMarker(ctx, P, W.penPose(P, tt, cam), c, tt) });
  board.objs.push({ draw: (ctx, tt, c) => W.drawEraser(ctx, tl.erasers[0], tt, c) });

  // sound events with screen pan and camera zoom
  const ev = tl.ev.map(e => {
    const c = cam.at(e.t); const x = e.x ?? c.x;
    return { ...e, pan: Math.max(-1, Math.min(1, (x - c.x) * c.z / 540)), z: c.z };
  });

  // texts the viewer must read, for readcheck
  const READ = [
    { id: 'title', text: 'DERET ANGKA', box: [955, 795, 1445, 885], t0: 1.95 },
    { id: 'hint', text: 'selisih → selisih lagi', box: [hint.x0, 1878, 1226, 1922], t0: 4.08 },
    { id: 'answer', text: '39', box: [X[6] - 66, 1410, X[6] + 66, 1505], t0: 7.82 },
  ];
  const texts = tt => {
    const c = cam.at(tt), out = [];
    for (const r of READ) if (tt >= r.t0) {
      const [x0, y0] = W.toScreen(c, r.box[0], r.box[1]), [x1, y1] = W.toScreen(c, r.box[2], r.box[3]);
      out.push({ id: r.id, text: r.text, x0, y0, x1, y1 });
    }
    return out;
  };
  return { dur: DUR, ev, texts, render: (ctx, tt) => board.render(ctx, tt, cam) };
}
