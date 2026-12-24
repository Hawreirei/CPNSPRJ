import type { ReactNode } from 'react';
import { Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { jepit } from './jepit';

/** Satu tangkapan layar aplikasi, lebar 1280 px. */
export const Gambar = ({ nama, y = 0 }: { nama: string; y?: number }) => (
  <Img src={staticFile(`layar/${nama}.webp`)} style={{ position: 'absolute', left: 0, top: -y, width: 1280, display: 'block' }} />
);

/** Halaman panjang yang digulir, dengan menu kiri tetap diam. */
export const Gulung = ({ panjang, menu, y }: { panjang: string; menu: string; y: number }) => (
  <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#f4f6fc' }}>
    <Gambar nama={panjang} y={y} />
    <div style={{ position: 'absolute', left: 0, top: 0, width: 239, height: 800, overflow: 'hidden' }}>
      <Gambar nama={menu} />
    </div>
  </div>
);

export type Halaman = [dari: number, isi: ReactNode, cara?: 'geser' | 'langsung'];

/** Berpindah halaman: "geser" untuk halaman baru, "langsung" untuk perubahan di halaman yang sama. */
export const Ganti = ({ isi }: { isi: Halaman[] }) => {
  const frame = useCurrentFrame();
  const i = isi.reduce((kini, [dari], k) => (frame >= dari ? k : kini), 0);
  const [dari, kini, cara] = isi[i];
  const t = cara === 'geser' ? interpolate(frame, [dari, dari + 9], [0, 1], { ...jepit, easing: Easing.out(Easing.cubic) }) : 1;
  return (
    <>
      {t < 1 && i > 0 ? <div style={{ position: 'absolute', inset: 0 }}>{isi[i - 1][1]}</div> : null}
      <div style={{ position: 'absolute', inset: 0, opacity: 0.25 + 0.75 * t, translate: `0px ${(1 - t) * 90}px` }}>{kini}</div>
    </>
  );
};

/** `atas` menimpa `bawah` dari kiri ke kanan, hanya di dalam `kotak`. */
export const Sapu = ({
  bawah,
  atas,
  kotak: [x, y, w, h],
  maju,
  pekat = 1,
}: {
  bawah: ReactNode;
  atas: ReactNode;
  kotak: [number, number, number, number];
  maju: number;
  pekat?: number;
}) => (
  <>
    {bawah}
    <div style={{ position: 'absolute', inset: 0, opacity: pekat, clipPath: `inset(${y}px ${1280 - x - w * maju}px ${800 - y - h}px ${x}px)` }}>{atas}</div>
  </>
);
