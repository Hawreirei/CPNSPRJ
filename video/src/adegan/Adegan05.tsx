import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { Gambar, Ganti, Gulung, Sapu } from '../lib/Layar';
import { jepit } from '../lib/jepit';
import { Panggung } from '../lib/Panggung';
import { Suara } from '../lib/Suara';
import { Judul, Subtitle } from '../lib/Teks';

export const Adegan05 = () => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [112, 134], [0, 960], { ...jepit, easing: Easing.bezier(0.6, 0, 0.2, 1) });
  const maju = interpolate(frame, [52, 88], [0, 1], { ...jepit, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const angka = interpolate(frame, [84, 92], [0, 1], jepit);
  const laporan =
    y > 0 ? (
      <Gulung panjang="reportTall" menu="report" y={y} />
    ) : (
      <Sapu
        bawah={<Sapu bawah={<Gambar nama="report0" />} atas={<Gambar nama="report" />} kotak={[1114, 130, 120, 350]} maju={1} pekat={angka} />}
        atas={<Gambar nama="report" />}
        kotak={[609, 130, 505, 350]}
        maju={maju}
      />
    );
  return (
    <Panggung
      adegan={5}
      layar={
        <Ganti
          isi={[
            [-1, <Gambar key="a" nama="catC" y={330} />],
            [0, laporan, 'geser'],
          ]}
        />
      }
      sorot={[
        { kotak: [600, 134, 626, 346], dari: 62, sampai: 114, angkat: 0.02 },
        { kotak: [280, 101, 472, 344], dari: 130, sampai: 158, angkat: 0.02 },
        { kotak: [768, 101, 472, 180], dari: 172, sampai: 226, angkat: 0.02 },
      ]}
    >
      <Judul
        paket="trial"
        isi={[
          { dari: 0, baris: ['Skor dan', 'ambang batas'] },
          { dari: 118, baris: ['Topik lemah', 'ketahuan'] },
          { dari: 160, baris: ['Waktu', 'per soal'] },
        ]}
      />
      <Subtitle adegan={5} />
      <Suara
        adegan={5}
        efek={[
          [0, 'whoosh'],
          [86, 'denting'],
          [112, 'whoosh'],
          [156, 'whoosh'],
        ]}
      />
    </Panggung>
  );
};
