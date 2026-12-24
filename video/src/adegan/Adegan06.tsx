import { useCurrentFrame } from 'remotion';
import { Gambar, Ganti, Gulung } from '../lib/Layar';
import { Panggung } from '../lib/Panggung';
import { Suara } from '../lib/Suara';
import { Judul, Subtitle } from '../lib/Teks';

export const Adegan06 = () => {
  const frame = useCurrentFrame();
  const ketik = frame < 150 ? 'tutor' : frame < 158 ? 'tutor1' : frame < 166 ? 'tutor2' : 'tutor3';
  return (
    <Panggung
      adegan={6}
      layar={
        <Ganti
          isi={[
            [-1, <Gulung key="a" panjang="reportTall" menu="report" y={960} />],
            [0, <Gambar key="b" nama="grid" />, 'geser'],
            [42, <Gambar key="c" nama="bahas" />, 'geser'],
            [126, <Gambar key="d" nama={ketik} />, 'langsung'],
          ]}
        />
      }
      sorot={[
        { kotak: [763, 360.5, 87.2, 40], dari: 18, sampai: 42, angkat: 0.16 },
        { kotak: [294, 503, 660, 58], dari: 62, sampai: 100, angkat: 0.03 },
        { kotak: [297, 728, 66, 27], dari: 112, sampai: 126, angkat: 0.12, redup: 0.35 },
        { kotak: [277, 423, 726, 80], dari: 174, sampai: 206, angkat: 0.02, redup: 0.35 },
      ]}
      kursor={[
        {
          titik: [
            [10, 960, 560],
            [32, 812, 384],
            [44, 812, 384],
          ],
          klik: [38],
        },
        {
          titik: [
            [96, 640, 640],
            [116, 334, 744],
            [128, 334, 744],
          ],
          klik: [123],
        },
      ]}
    >
      <Judul
        paket="trial"
        isi={[
          { dari: 0, baris: ['Ketuk nomor', 'yang salah'] },
          { dari: 46, baris: ['Pembahasan', '+ trik cepat'] },
          { dari: 124, baris: ['Tanya AI', 'soal itu juga'] },
        ]}
      />
      <Subtitle adegan={6} />
      <Suara
        adegan={6}
        efek={[
          [0, 'whoosh'],
          [38, 'klik'],
          [42, 'whoosh'],
          [123, 'klik'],
          [128, 'denting'],
        ]}
      />
    </Panggung>
  );
};
