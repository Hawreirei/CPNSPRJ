import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { Gambar } from '../lib/Layar';
import { jepit } from '../lib/jepit';
import { Panggung } from '../lib/Panggung';
import { Suara } from '../lib/Suara';
import { Judul, Subtitle } from '../lib/Teks';
import { W } from '../lib/warna';

/** Cakram kuning jatuh ke layar, lalu membuka halaman depan SKORIN. */
export const Adegan02 = () => {
  const frame = useCurrentFrame();
  const jatuh = interpolate(frame, [0, 8], [0, 1], { ...jepit, easing: Easing.in(Easing.quad) });
  const buka = interpolate(frame, [8, 30], [0, 1], { ...jepit, easing: Easing.bezier(0.5, 0, 0.1, 1) });
  const cincin = interpolate(frame, [12, 38], [0, 1], { ...jepit, easing: Easing.bezier(0.5, 0, 0.1, 1) });
  return (
    <Panggung
      adegan={2}
      layar={
        <>
          <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(900px 520px at 50% 0, ${W.terang}, ${W.navy} 85%)` }} />
          <div
            style={{
              position: 'absolute',
              left: 640 - 1100 * buka - 60,
              top: 400 - 1100 * buka - 60 - 700 * (1 - jatuh),
              width: 2200 * buka + 120,
              height: 2200 * buka + 120,
              borderRadius: '50%',
              background: W.kuning,
            }}
          />
          <div style={{ position: 'absolute', inset: 0, clipPath: `circle(${1000 * cincin}px at 640px 400px)` }}>
            <Gambar nama="landing" />
          </div>
        </>
      }
    >
      <Judul isi={[{ dari: 6, baris: ['Satu web,', 'semua latihan.'], ukuran: 104 }]} />
      <Subtitle adegan={2} />
      <Suara adegan={2} efek={[[0, 'dentum']]} />
    </Panggung>
  );
};
