import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { jepit } from '../lib/jepit';
import { Panggung } from '../lib/Panggung';
import { Suara } from '../lib/Suara';
import { Judul, Subtitle } from '../lib/Teks';
import { HURUF, W } from '../lib/warna';

const TABUNG = [
  { nama: 'TWK', ambang: 65, skor: 80, warna: W.TWK, dari: 34 },
  { nama: 'TIU', ambang: 80, skor: 75, warna: W.TIU, dari: 42 },
  { nama: 'TKP', ambang: 166, skor: 180, warna: W.TKP, dari: 50 },
];
const TINGGI = 420;
/** Garis ambang ketiga tabung sejajar, jadi tinggi isi = skor dibanding ambangnya. */
const GARIS = 0.68;

const Tabung = ({ nama, ambang, skor, warna, dari }: (typeof TABUNG)[number]) => {
  const frame = useCurrentFrame();
  const naik = interpolate(frame, [dari, dari + 34], [0, 1], { ...jepit, easing: Easing.bezier(0.2, 0.8, 0.2, 1) });
  const kurang = skor < ambang;
  const kedip = kurang && frame > 84 ? 0.5 + 0.5 * Math.cos(((frame - 84) / 30) * Math.PI * 2 * 1.75) : 0;
  return (
    <div style={{ flex: 1, textAlign: 'center', opacity: interpolate(frame, [70, 84], [1, kurang ? 1 : 0.62], jepit) }}>
      <div style={{ fontSize: 60, fontWeight: 800 }}>{nama}</div>
      <div
        style={{
          position: 'relative',
          height: TINGGI,
          margin: '10px 0 16px',
          borderRadius: 28,
          border: `4px solid ${kurang && frame > 84 ? W.kuning : W.langit}`,
          background: '#0b1b45b0',
          overflow: 'hidden',
          boxShadow: `0 0 ${60 * kedip}px ${W.kuning}88`,
        }}
      >
        <div
          style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${(skor / ambang) * GARIS * 100 * naik}%`, background: `linear-gradient(${warna}, ${warna}66)` }}
        />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: `${GARIS * 100}%`, height: 6, background: '#fff' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 22, fontSize: 70, fontWeight: 800, letterSpacing: '-0.03em' }}>{Math.round(skor * naik)}</div>
      </div>
      <div style={{ fontSize: 36, fontWeight: 700, color: kurang && frame > 84 ? W.kuning : '#fff' }}>ambang {ambang}</div>
    </div>
  );
};

export const Adegan01 = () => {
  const frame = useCurrentFrame();
  const masuk = interpolate(frame, [16, 34], [0, 1], { ...jepit, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const terserap = interpolate(frame, [150, 162], [0, 1], { ...jepit, easing: Easing.in(Easing.cubic) });
  return (
    <Panggung
      adegan={1}
      bukaan={interpolate(frame, [0, 28], [66, 0], { ...jepit, easing: Easing.bezier(0.3, 0.05, 0.1, 1) })}
      nyala={interpolate(frame, [4, 30], [0.25, 1], jepit)}
      layar={<div style={{ position: 'absolute', inset: 0, background: `radial-gradient(900px 520px at 50% 0, ${W.terang}, ${W.navy} 85%)` }} />}
    >
      <AbsoluteFill
        style={{
          fontFamily: HURUF,
          color: '#fff',
          opacity: masuk * (1 - terserap),
          transformOrigin: '540px 1300px',
          transform: `translateY(${(1 - masuk) * 190}px) scale(${(0.8 + 0.2 * masuk) * (1 - 0.7 * terserap)})`,
        }}
      >
        <div style={{ position: 'absolute', left: 90, right: 90, top: 462, display: 'flex', gap: 56 }}>
          {TABUNG.map((t) => (
            <Tabung key={t.nama} {...t} />
          ))}
        </div>
      </AbsoluteFill>
      <Judul
        awalFilm
        isi={[
          { dari: 0, baris: ['SKD punya', '3 ambang batas'], ukuran: 100 },
          { dari: 78, baris: ['Gagal satu,', 'belum lulus.'] },
        ]}
      />
      <Subtitle adegan={1} contoh={false} />
      <Suara
        adegan={1}
        efek={[
          [0, 'dentum'],
          [84, 'klik'],
          [148, 'whoosh'],
        ]}
      />
    </Panggung>
  );
};
