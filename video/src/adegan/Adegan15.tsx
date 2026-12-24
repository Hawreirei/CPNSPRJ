import { Easing, Interactive, interpolate, useCurrentFrame } from 'remotion';
import { Gambar, Ganti, Gulung } from '../lib/Layar';
import { jepit } from '../lib/jepit';
import { Panggung } from '../lib/Panggung';
import { Suara } from '../lib/Suara';
import { Judul, Subtitle } from '../lib/Teks';
import { HURUF, W } from '../lib/warna';

const KEPALA = ['', 'Trial', '1 bulan', 'Selamanya'];
const BARIS = [
  ['Semua fitur', 'ada', 'ada', 'ada'],
  ['Tryout SKD', '2 set', '21 set', '21 set'],
  ['Lama akses', '2 hari', '30 hari', 'selamanya'],
  ['Harga', 'Gratis', 'Rp60.000', 'Rp99.000'],
];
const KOLOM = '1.16fr .84fr 1fr 1.08fr';
const TABEL = 238;

const Tabel = () => {
  const frame = useCurrentFrame();
  if (frame < TABEL) return null;
  const e = interpolate(frame, [TABEL, TABEL + 18], [0, 1], { ...jepit, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <Interactive.Div
      name="Tabel perbandingan paket"
      style={{
        position: 'absolute',
        left: 50,
        right: 50,
        top: 462,
        borderRadius: 36,
        overflow: 'hidden',
        background: W.navy,
        boxShadow: `0 0 0 3px ${W.langit}, 0 40px 90px #050b21aa`,
        fontFamily: HURUF,
        color: '#fff',
        opacity: e,
        translate: `0px ${(1 - e) * 160}px`,
      }}
    >
      <div style={{ display: 'grid', gridTemplateColumns: KOLOM, background: W.biru, fontSize: 40, fontWeight: 800, textAlign: 'center' }}>
        {KEPALA.map((k, i) => (
          <div key={k} style={{ padding: '24px 6px 26px', background: i === 3 ? W.kuning : undefined, color: i === 3 ? W.navy : undefined }}>
            {k}
          </div>
        ))}
      </div>
      {BARIS.map((b, r) => (
        <div
          key={b[0]}
          style={{
            display: 'grid',
            gridTemplateColumns: KOLOM,
            alignItems: 'center',
            borderTop: r ? `2px solid ${W.biru}` : undefined,
            fontSize: 38,
            fontWeight: r === 3 ? 800 : 700,
            textAlign: 'center',
            opacity: interpolate(frame, [TABEL + 8 + r * 4, TABEL + 16 + r * 4], [0, 1], jepit),
          }}
        >
          {b.map((sel, i) => (
            <div key={i} style={{ padding: i ? '29px 4px' : '29px 4px 29px 32px', textAlign: i ? 'center' : 'left', color: i ? '#fff' : W.cincin, letterSpacing: '-0.02em' }}>
              {sel}
            </div>
          ))}
        </div>
      ))}
    </Interactive.Div>
  );
};

export const Adegan15 = () => (
  <Panggung
    adegan={15}
    layar={
      <Ganti
        isi={[
          [-1, <Gulung key="a" panjang="paidTall" menu="setsPaid" y={0} />],
          [0, <Gambar key="b" nama="harga" />, 'geser'],
        ]}
      />
    }
    sorot={[
      { kotak: [462, 198, 356, 283], dari: 20, sampai: 86, angkat: 0.02 },
      { kotak: [482, 436, 218, 24], dari: 98, sampai: 134, angkat: 0.14 },
      { kotak: [836, 198, 356, 283], dari: 156, sampai: 228, angkat: 0.02 },
    ]}
  >
    <Judul
      paket="langganan"
      isi={[
        { dari: 0, baris: ['30 hari,', 'semua fitur'] },
        { dari: 84, baris: ['Tidak diperpanjang', 'otomatis'], ukuran: 98 },
        { dari: 140, baris: ['Sekali bayar,', 'selamanya'] },
        { dari: 230, baris: ['Pilih sesuai', 'kebutuhan'] },
      ]}
    />
    <Tabel />
    <Subtitle adegan={15} contoh={false} />
    <Suara
      adegan={15}
      efek={[
        [0, 'whoosh'],
        [134, 'whoosh'],
        [228, 'whoosh'],
        [240, 'denting'],
      ]}
    />
  </Panggung>
);
