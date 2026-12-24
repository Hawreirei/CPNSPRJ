import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { Gambar, Ganti, Gulung } from '../lib/Layar';
import { jepit } from '../lib/jepit';
import { Panggung } from '../lib/Panggung';
import { Suara } from '../lib/Suara';
import { Judul, Subtitle } from '../lib/Teks';
import { W } from '../lib/warna';

/** Kata "terbuka" dan drop musik. */
const BUKA = 146;

/** Trial berakhir, semua terkunci, lalu sapuan cahaya membuka gemboknya. */
export const Adegan12 = () => {
  const frame = useCurrentFrame();
  const sapu = interpolate(frame, [BUKA - 2, BUKA + 18], [0, 1], { ...jepit, easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const tepi = -340 + 1960 * sapu;
  const gulir = interpolate(frame, [180, 262], [0, 1054], { ...jepit, easing: Easing.bezier(0.45, 0, 0.35, 1) });
  const layar =
    frame < BUKA - 2 ? (
      <Ganti
        isi={[
          [-1, <Gambar key="a" nama="lab1" />],
          [0, <Gambar key="b" nama="expired" />, 'geser'],
          [94, <Gambar key="c" nama="locked" />, 'geser'],
        ]}
      />
    ) : (
      <>
        <Gambar nama="locked" />
        <div style={{ position: 'absolute', inset: 0, clipPath: `polygon(0 0, ${tepi + 320}px 0, ${tepi}px 800px, 0 800px)` }}>
          <Gulung panjang="paidTall" menu="setsPaid" y={gulir} />
        </div>
        {sapu < 1 ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(111.8deg, #ffc93c00 0, #ffc93cee 46%, #fff 50%, #ffc93cee 54%, #ffc93c00 100%)`,
              width: 360,
              left: tepi - 20,
              transform: 'skewX(-21.8deg)',
            }}
          />
        ) : null}
      </>
    );
  return (
    <Panggung
      adegan={12}
      layar={layar}
      nyala={interpolate(frame, [0, 30, BUKA - 2, BUKA + 6], [1, 0.35, 0.35, 1.1], jepit)}
      sorot={[
        { kotak: [256, 68, 768, 132], dari: 50, sampai: 94, angkat: 0.02 },
        { kotak: [654, 100, 81, 20], dari: 114, sampai: BUKA - 2, angkat: 0.3 },
      ]}
    >
      <AbsoluteFill style={{ background: W.gelap, opacity: interpolate(frame, [0, 24, BUKA - 4, BUKA + 4], [0, 0.32, 0.32, 0], jepit) }} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(900px 900px at 540px 860px, #fff, ${W.kuning}aa 40%, ${W.kuning}00 100%)`,
          opacity: interpolate(frame, [BUKA - 1, BUKA + 1, BUKA + 14], [0, 0.5, 0], jepit),
        }}
      />
      <Judul
        isi={[
          { dari: 0, baris: ['Setelah', '2 hari'] },
          { dari: 52, baris: ['Akses trial', 'berakhir'] },
        ]}
        selesai={BUKA}
      />
      <Judul
        paket="langganan"
        paketDari={BUKA}
        isi={[
          { dari: BUKA, baris: ['Semuanya', 'terbuka lagi'] },
          { dari: 188, baris: ['+19 Tryout', 'Premium'] },
        ]}
      />
      <Subtitle adegan={12} />
      <Suara
        adegan={12}
        efek={[
          [0, 'whoosh'],
          [94, 'whoosh'],
          [BUKA - 3, 'buka'],
          [BUKA, 'dentum'],
          [178, 'whoosh'],
        ]}
      />
    </Panggung>
  );
};
