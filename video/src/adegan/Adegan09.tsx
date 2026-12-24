import { useCurrentFrame } from 'remotion';
import { Gambar, Ganti } from '../lib/Layar';
import { Panggung } from '../lib/Panggung';
import { Suara } from '../lib/Suara';
import { Judul, Subtitle } from '../lib/Teks';

export const Adegan09 = () => {
  const frame = useCurrentFrame();
  const hitung = Math.min(6, Math.max(0, Math.floor((frame - 118) / 4)));
  return (
    <Panggung
      adegan={9}
      layar={
        <Ganti
          isi={[
            [-1, <Gambar key="a" nama="pola1" />],
            [0, <Gambar key="b" nama="kamus" />, 'geser'],
            [74, <Gambar key="c" nama="trik" />, 'geser'],
            [116, <Gambar key="d" nama={`drill${hitung}`} />, 'geser'],
            [142, <Gambar key="e" nama="drillOk" />, 'langsung'],
            [150, <Gambar key="f" nama="lab" />, 'geser'],
            [184, <Gambar key="g" nama="lab1" />, 'langsung'],
          ]}
        />
      }
      sorot={[
        { kotak: [506, 530, 734, 142], dari: 56, sampai: 76, angkat: 0.03 },
        { kotak: [540, 641, 320, 82], dari: 92, sampai: 118, angkat: 0.05 },
        { kotak: [97, 120, 650, 64], dari: 130, sampai: 144, angkat: 0.02 },
        { kotak: [823, 512, 92, 122], dari: 184, sampai: 214, angkat: 0.14 },
      ]}
      kursor={[
        {
          titik: [
            [122, 640, 420],
            [136, 190, 295],
            [146, 190, 295],
          ],
          klik: [141],
        },
        {
          titik: [
            [156, 1060, 420],
            [176, 870, 580],
            [188, 870, 580],
          ],
          klik: [183],
        },
      ]}
    >
      <Judul
        paket="trial"
        isi={[
          { dari: 0, baris: ['Materi TIU'] },
          { dari: 42, baris: ['Kamus', 'rumus'] },
          { dari: 76, baris: ['61 trik', 'cepat'] },
          { dari: 118, baris: ['Drill', 'Kilat'] },
          { dari: 152, baris: ['Lab Pola', 'soal gambar'] },
        ]}
      />
      <Subtitle adegan={9} />
      <Suara
        adegan={9}
        efek={[
          [0, 'whoosh'],
          [38, 'whoosh'],
          [74, 'whoosh'],
          [116, 'whoosh'],
          [141, 'klik'],
          [150, 'whoosh'],
          [183, 'klik'],
          [186, 'denting'],
        ]}
      />
    </Panggung>
  );
};
