import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { Gambar, Ganti } from '../lib/Layar';
import { jepit } from '../lib/jepit';
import { Panggung } from '../lib/Panggung';
import { Suara } from '../lib/Suara';
import { Judul, Subtitle } from '../lib/Teks';

const PILIH = 62;
const RAGU = 147;
/** Frame saat jam di kepala halaman berganti angka: 41:20, 41:19, ... */
const DETIK = [0, 8, 36, PILIH, 96, RAGU, 172];

export const Adegan04 = () => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [122, 142], [0, 330], { ...jepit, easing: Easing.bezier(0.6, 0, 0.2, 1) });
  const badan = frame < PILIH ? 'catA' : frame < RAGU ? 'catB' : 'catC';
  const jam = DETIK.reduce((kini, f, i) => (frame >= f ? i : kini), 0);
  const cat = (
    <>
      <Gambar nama={badan} y={y} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1280, height: 72, overflow: 'hidden' }}>
        <Gambar nama={`catHead${jam}`} />
      </div>
    </>
  );
  return (
    <Panggung
      adegan={4}
      layar={
        <Ganti
          isi={[
            [-1, <Gambar key="a" nama="setsTrial" />],
            [0, cat, 'geser'],
          ]}
        />
      }
      sorot={[
        { kotak: [1049, 8, 123, 54], dari: 88, sampai: 106, angkat: 0.1 },
        { kotak: [962, 150, 298, 642], dari: 114, sampai: 130, angkat: 0.02 },
        { kotak: [1084.6, 419, 51.8, 40], dari: 165, sampai: 189, angkat: 0.22 },
      ]}
      kursor={[
        {
          titik: [
            [36, 560, 700],
            [56, 158, 724],
            [68, 158, 724],
          ],
          klik: [PILIH],
        },
        {
          titik: [
            [124, 560, 560],
            [142, 270, 662],
            [153, 270, 662],
          ],
          klik: [RAGU],
        },
      ]}
    >
      <Judul
        paket="trial"
        isi={[
          { dari: 0, baris: ['Simulasi', 'ujian CAT'] },
          { dari: 78, baris: ['Timer dan', 'grid nomor'] },
          { dari: 134, baris: ['Tanda', 'ragu-ragu'] },
        ]}
      />
      <Subtitle adegan={4} />
      <Suara
        adegan={4}
        efek={[
          [0, 'whoosh'],
          [PILIH, 'klik'],
          [72, 'whoosh'],
          [RAGU, 'klik'],
          [152, 'whoosh'],
          [166, 'denting'],
        ]}
      />
    </Panggung>
  );
};
