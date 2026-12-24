/** Lama tiap adegan dalam frame (30 fps). Potongannya jatuh di ketukan musik 105 bpm. */
export const FPS = 30;
export const LAMA = { 1: 162, 2: 129, 3: 231, 4: 189, 5: 231, 6: 206, 7: 257, 8: 197, 9: 214, 12: 272, 13: 138, 15: 327, 16: 160 } as const;
export type NomorAdegan = keyof typeof LAMA;
export const URUTAN = Object.keys(LAMA).map(Number) as NomorAdegan[];

export const mulaiAdegan = (n: NomorAdegan) => URUTAN.slice(0, URUTAN.indexOf(n)).reduce((jumlah, k) => jumlah + LAMA[k], 0);
export const TOTAL = URUTAN.reduce((jumlah, k) => jumlah + LAMA[k], 0);

/** Frame di dalam adegan saat narasinya mulai. Adegan 12 diatur supaya kata "terbuka" jatuh di frame 146. */
export const mulaiSuara = (n: NomorAdegan) => (n === 12 ? 7 : 9);
/** Panjang berkas narasi per adegan, detik. */
export const LAMA_SUARA: Record<NomorAdegan, number> = { 1: 5.34, 2: 3.56, 3: 6.93, 4: 5.22, 5: 6.8, 6: 5.63, 7: 7.73, 8: 5.63, 9: 6.52, 12: 7.92, 13: 4.08, 15: 8, 16: 3.66 };
