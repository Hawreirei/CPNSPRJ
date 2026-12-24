import { Gambar, Ganti } from '../lib/Layar';
import { Panggung } from '../lib/Panggung';
import { Suara } from '../lib/Suara';
import { Judul, Subtitle } from '../lib/Teks';

export const Adegan08 = () => (
  <Panggung
    adegan={8}
    layar={
      <Ganti
        isi={[
          [-1, <Gambar key="a" nama="beranda" />],
          [0, <Gambar key="b" nama="kisi" />, 'geser'],
          [104, <Gambar key="c" nama="kartuDepan" />, 'geser'],
          [126, <Gambar key="d" nama="kartuBelakang" />, 'langsung'],
          [142, <Gambar key="e" nama="pola" />, 'geser'],
          [170, <Gambar key="f" nama="pola1" />, 'langsung'],
        ]}
      />
    }
    sorot={[
      { kotak: [278, 112, 572, 178], dari: 66, sampai: 104, angkat: 0.03 },
      { kotak: [376, 120, 768, 198], dari: 127, sampai: 142, angkat: 0.02 },
      { kotak: [874, 474, 352, 54], dari: 171, sampai: 194, angkat: 0.05 },
    ]}
    kursor={[
      {
        titik: [
          [106, 760, 420],
          [120, 487, 274],
          [129, 487, 274],
          [140, 700, 420],
        ],
        klik: [125],
      },
      {
        titik: [
          [150, 1060, 520],
          [164, 922, 649],
          [174, 922, 649],
        ],
        klik: [169],
      },
    ]}
  >
    <Judul
      paket="trial"
      isi={[
        { dari: 0, baris: ['Materi', 'TWK dan TKP'] },
        { dari: 66, baris: ['Kisi-kisi', 'terbaru'] },
        { dari: 106, baris: ['Kartu', 'hafalan'] },
        { dari: 144, baris: ['Pola', 'jawaban'] },
      ]}
    />
    <Subtitle adegan={8} />
    <Suara
      adegan={8}
      efek={[
        [0, 'whoosh'],
        [44, 'whoosh'],
        [104, 'whoosh'],
        [125, 'klik'],
        [142, 'whoosh'],
        [169, 'klik'],
      ]}
    />
  </Panggung>
);
