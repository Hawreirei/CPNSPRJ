import { LAMA, URUTAN, type NomorAdegan } from './jadwal';
import { kameraPada, pose, type Gerak, type Pose } from './kamera';

const lebar = (ry: number, cy = 850, s = 0.74) => pose(640, 400, s, { cy, ry, rx: 3 });

/** Jalur kamera tiap adegan. Setiap adegan mulai dari pose terakhir adegan sebelumnya. */
export const RUTE: Record<NomorAdegan, Gerak[]> = {
  1: [[0, 40, lebar(0, 1420, 0.74)]],
  2: [
    [0, 26, lebar(-9)],
    [58, 128, lebar(5, 850, 0.77)],
  ],
  3: [
    [12, 44, pose(1000, 350, 2.05, { ry: -3 })],
    [84, 108, pose(760, 225, 1.09)],
    [150, 174, pose(505, 228, 2.05, { ry: 3 })],
  ],
  4: [
    [0, 24, lebar(7, 850, 0.76)],
    [32, 56, pose(385, 530, 1.5, { ry: 2 })],
    [72, 92, pose(1085, 130, 2.1)],
    [100, 122, pose(1088, 445, 1.38, { ry: -2 })],
    [124, 143, pose(345, 610, 1.85, { ry: 3 })],
    [152, 172, pose(1040, 465, 2.1, { ry: -3 })],
  ],
  5: [
    [0, 24, lebar(-7, 850, 0.76)],
    [34, 60, pose(915, 305, 1.56, { ry: -3 })],
    [112, 134, pose(516, 318, 2.05, { ry: 3 })],
    [156, 176, pose(1004, 262, 2.05, { ry: -3 })],
  ],
  6: [
    [0, 22, pose(772, 350, 1.42)],
    [40, 64, pose(628, 590, 1.5, { ry: 2 })],
    [96, 116, pose(500, 650, 2.05, { ry: 3 })],
    [126, 148, pose(640, 402, 1.34)],
  ],
  7: [
    [0, 20, pose(400, 300, 1.3, { ry: 3 })],
    [70, 94, pose(990, 640, 2.0, { ry: -3 })],
    [126, 146, pose(598, 350, 1.55, { ry: 2 })],
    [160, 182, pose(533, 566, 1.86, { ry: 3 })],
  ],
  8: [
    [0, 24, lebar(-7, 850, 0.76)],
    [44, 68, pose(562, 215, 1.68, { ry: 2 })],
    [102, 122, pose(760, 250, 1.26)],
    [138, 158, pose(890, 430, 1.44, { ry: -2 })],
  ],
  9: [
    [0, 24, lebar(7, 850, 0.76)],
    [38, 60, pose(872, 530, 1.33, { ry: -2 })],
    [74, 94, pose(700, 645, 2.05, { ry: 2 })],
    [116, 134, pose(454, 285, 1.42)],
    [148, 168, pose(918, 480, 1.58, { ry: -2 })],
  ],
  12: [
    [0, 22, lebar(-6, 850, 0.76)],
    [30, 54, pose(641, 160, 1.26)],
    [94, 118, pose(760, 400, 1.06)],
    [146, 172, pose(760, 400, 1.09)],
    [236, 270, lebar(9, 870, 0.72)],
  ],
  13: [
    [0, 22, lebar(6, 930, 0.7)],
    [22, 138, lebar(-8, 930, 0.71)],
  ],
  15: [
    [0, 22, pose(640, 340, 2.0, { ry: 3 })],
    [84, 100, pose(610, 400, 2.4, { ry: 3 })],
    [134, 160, pose(1014, 340, 2.0, { ry: -3 })],
    [226, 254, lebar(0, 1390, 0.76)],
  ],
  16: [
    [0, 18, pose(400, 380, 1.3, { ry: 3 })],
    [34, 60, lebar(-7, 768, 0.67)],
  ],
};

const PEMBUKA: Pose = pose(640, 400, 0.7, { cy: 1400, ry: -10, rx: 3 });

export const awalKamera = (n: NomorAdegan): Pose => {
  const i = URUTAN.indexOf(n);
  if (i === 0) return PEMBUKA;
  const lalu = URUTAN[i - 1];
  return kameraPada(LAMA[lalu], awalKamera(lalu), RUTE[lalu]);
};
