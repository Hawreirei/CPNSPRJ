import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { Gambar, Ganti, Sapu } from '../lib/Layar';
import { jepit } from '../lib/jepit';
import { Panggung } from '../lib/Panggung';
import { Suara } from '../lib/Suara';
import { Judul, Subtitle } from '../lib/Teks';

export const Adegan07 = () => {
  const frame = useCurrentFrame();
  const garis = interpolate(frame, [134, 160], [0, 1], { ...jepit, easing: Easing.bezier(0.3, 0, 0.3, 1) });
  return (
    <Panggung
      adegan={7}
      layar={
        <Ganti
          isi={[
            [-1, <Gambar key="a" nama="tutor3" />],
            [0, <Gambar key="b" nama="review" />, 'geser'],
            [68, <Gambar key="c" nama="review1" />, 'langsung'],
            [124, <Sapu key="d" bawah={<Gambar nama="progress0" />} atas={<Gambar nama="progress" />} kotak={[285, 325, 628, 190]} maju={garis} />, 'geser'],
            [160, <Gambar key="e" nama="beranda" />, 'geser'],
          ]}
        />
      }
      sorot={[
        { kotak: [14, 194, 216, 30], dari: 24, sampai: 56, angkat: 0.04 },
        { kotak: [764, 672, 460, 64], dari: 92, sampai: 126, angkat: 0.04 },
        { kotak: [280, 202, 635, 322], dari: 142, sampai: 160, angkat: 0.02 },
        { kotak: [280, 478, 507, 192], dari: 178, sampai: 202, angkat: 0.03 },
        { kotak: [276, 428, 248, 30], dari: 204, sampai: 252, angkat: 0.12 },
      ]}
      kursor={[
        {
          titik: [
            [44, 620, 520],
            [62, 392, 668],
            [72, 392, 668],
          ],
          klik: [67],
        },
        {
          titik: [
            [94, 900, 600],
            [112, 1168, 716],
            [126, 1168, 716],
          ],
          klik: [119],
        },
      ]}
    >
      <Judul
        paket="trial"
        isi={[
          { dari: 0, baris: ['Buku', 'Kesalahan'] },
          { dari: 78, baris: ['Diulang sesuai', 'jadwal'] },
          { dari: 128, baris: ['Progres', 'tercatat'] },
          { dari: 164, baris: ['Target harian', 'dan streak'] },
        ]}
      />
      <Subtitle adegan={7} />
      <Suara
        adegan={7}
        efek={[
          [0, 'whoosh'],
          [67, 'klik'],
          [119, 'klik'],
          [124, 'whoosh'],
          [160, 'whoosh'],
          [206, 'denting'],
        ]}
      />
    </Panggung>
  );
};
