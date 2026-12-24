import { Gambar, Ganti } from '../lib/Layar';
import { Panggung } from '../lib/Panggung';
import { Suara } from '../lib/Suara';
import { Judul, Subtitle } from '../lib/Teks';

export const Adegan03 = () => (
  <Panggung
    adegan={3}
    layar={
      <Ganti
        isi={[
          [0, <Gambar key="a" nama="landing" />],
          [82, <Gambar key="b" nama="setsTrial" />, 'geser'],
        ]}
      />
    }
    sorot={[
      { kotak: [833, 245, 334, 50], dari: 44, sampai: 82 },
      { kotak: [280, 158, 960, 137], dari: 106, sampai: 156, angkat: 0.02 },
      { kotak: [296, 206, 178, 24], dari: 174, sampai: 222, angkat: 0.12 },
    ]}
    kursor={[
      {
        titik: [
          [38, 1120, 420],
          [66, 1010, 276],
          [84, 1010, 276],
        ],
        klik: [78],
      },
      {
        titik: [
          [196, 640, 330],
          [218, 402, 268],
          [231, 402, 268],
        ],
        klik: [226],
      },
    ]}
  >
    <Judul
      paket="trial"
      paketDari={2}
      isi={[
        { dari: 0, baris: ['Trial gratis', '2 hari'] },
        { dari: 84, baris: ['2 set tryout', 'langsung siap'] },
        { dari: 160, baris: ['110 soal', 'per set'] },
      ]}
    />
    <Subtitle adegan={3} />
    <Suara
      adegan={3}
      efek={[
        [12, 'whoosh'],
        [78, 'klik'],
        [84, 'whoosh'],
        [226, 'klik'],
      ]}
    />
  </Panggung>
);
