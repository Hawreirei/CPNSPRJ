import { createContext, useContext, type ReactNode } from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { mulaiAdegan, type NomorAdegan } from './jadwal';
import { jepit } from './jepit';
import { kameraPada, type Pose } from './kamera';
import { awalKamera, RUTE } from './rute';
import { W } from './warna';

const PoseKini = createContext(1);

/** Lantai lembar jawaban: baris bulatan yang mengalir ke arah penonton. */
const Lantai = ({ waktu }: { waktu: number }) => {
  const fase = waktu * 0.028;
  const geser = fase % 1;
  const baris = Math.floor(fase);
  const bulatan: ReactNode[] = [];
  for (let r = -1; r < 18; r++) {
    const d = r + geser;
    const z = 1 / (1 + (17 - d) * 0.26);
    const y = 1070 + 830 * z ** 1.25;
    const jarak = 170 * z;
    const pudar = Math.min(1, d + 1);
    for (let c = -14; c <= 14; c++) {
      const x = 540 + c * jarak;
      if (x < -60 || x > 1140) continue;
      const isi = ((((r - baris) * 7 + c * 13 + 99) % 17) + 17) % 17 === 0;
      bulatan.push(
        <ellipse
          key={`${r - baris}_${c}`}
          cx={x}
          cy={y}
          rx={52 * z}
          ry={52 * z * 0.36}
          fill={isi ? W.kuning : 'none'}
          stroke="#5b8df0"
          strokeWidth={2.6 * z + 0.4}
          opacity={(isi ? 0.95 : 0.7) * (0.3 + z * 0.7) * pudar}
        />,
      );
    }
  }
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, width: 1080, height: 1920 }}>
      {bulatan}
    </svg>
  );
};

/** Garis laju yang hanya muncul saat kamera melesat. */
const GarisLaju = ({ laju, waktu }: { laju: number; waktu: number }) => {
  if (laju < 0.02) return null;
  const garis = Array.from({ length: 30 }, (_, i) => {
    const sudut = (i * 137.5 * Math.PI) / 180;
    const jarak = 360 + ((i * 97 + waktu * 46) % 900);
    const panjang = 90 + jarak * 0.28;
    return (
      <line
        key={i}
        x1={540 + Math.cos(sudut) * jarak}
        y1={900 + Math.sin(sudut) * jarak}
        x2={540 + Math.cos(sudut) * (jarak + panjang)}
        y2={900 + Math.sin(sudut) * (jarak + panjang)}
        stroke={i % 5 ? W.langit : W.kuning}
        strokeWidth={1.5 + jarak / 420}
        strokeLinecap="round"
      />
    );
  });
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, opacity: Math.min(0.75, laju * 7) }}>
      {garis}
    </svg>
  );
};

const Papan = () => {
  const tombol: ReactNode[] = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) tombol.push(<rect key={`${r}_${c}`} x={136 + c * 76} y={50 + r * 72} width={66} height={60} rx={9} fill="#0f1c42" />);
  return (
    <svg viewBox="0 0 1332 860" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <rect x={118} y={34} width={1096} height={390} rx={18} fill="#5469a5" />
      {tombol}
      <rect x={416} y={470} width={500} height={330} rx={20} fill="#a9bbe2" stroke="#7388bf" strokeWidth={3} />
    </svg>
  );
};

/**
 * Layar 1280 x 800 di dalam laptop. `bukaan` 0 berarti terbuka penuh, 102 berarti tertutup.
 * Tiap bidang punya matriks 3D sendiri dan dilukis berurutan dari belakang. `preserve-3d` sengaja tidak dipakai:
 * pengurutan bidangnya di Chromium tanpa GPU menghilangkan petak-petak layar.
 */
const Laptop = ({ kamera, bukaan, nyala, children }: { kamera: Pose; bukaan: number; nyala: number; children: ReactNode }) => {
  // Layar dirasterkan mendekati ukuran tampilnya, supaya teks tetap tajam di setiap zoom.
  const raster = kamera.s < 0.95 ? 1 : kamera.s < 1.45 ? 1.5 : kamera.s < 1.9 ? 2 : 2.5;
  const dunia = `translate(540px, ${kamera.cy}px) perspective(5200px) scale3d(${kamera.s}, ${kamera.s}, ${kamera.s}) rotateX(${kamera.rx}deg) rotateY(${kamera.ry}deg) translate(${-kamera.x}px, ${-kamera.y}px)`;
  const tutup = `${dunia} translate(640px, 836px) rotateX(${-bukaan}deg) translate(-640px, -836px)`;
  const bidang = { position: 'absolute', left: 0, top: 0, transformOrigin: '0 0' } as const;
  return (
    <>
      <div
        style={{
          ...bidang,
          width: 2560,
          height: 1920,
          opacity: 0.75 * nyala,
          transform: `${dunia} translate3d(-640px, -560px, -60px)`,
          background: 'radial-gradient(closest-side, #3f7ff0aa 0, #2f6fdb55 45%, #2f6fdb00 100%)',
        }}
      />
      <div
        style={{
          ...bidang,
          width: 1332,
          height: 860,
          borderRadius: '10px 10px 60px 60px',
          background: 'linear-gradient(#7f93c4, #c9d6f2 30%, #dfe8fb)',
          transform: `${dunia} translate(-26px, 836px) rotateX(78deg)`,
        }}
      >
        <Papan />
      </div>
      <div
        style={{
          ...bidang,
          width: 1332,
          height: 34,
          borderRadius: '0 0 40px 40px',
          background: 'linear-gradient(#9fb1dc, #42558c)',
          transform: `${dunia} translate3d(-26px, 1015px, 841px)`,
        }}
      />
      <div
        style={{
          ...bidang,
          width: 1332,
          height: 864,
          borderRadius: '30px 30px 8px 8px',
          background: 'linear-gradient(#8ea3d6, #54689f)',
          transform: `${tutup} translate3d(-26px, -28px, -24px)`,
        }}
      />
      <div style={{ ...bidang, transform: `${tutup} translate(-26px, -28px) scale(${1 / raster})`, willChange: 'transform' }}>
        <div
          style={{ position: 'relative', width: 1332, height: 864, zoom: raster, borderRadius: '30px 30px 8px 8px', background: '#070c1c', boxShadow: 'inset 0 0 0 3px #6f8fce' }}
        >
          <div style={{ position: 'absolute', left: 26, top: 28, width: 1280, height: 800 }}>{children}</div>
        </div>
      </div>
    </>
  );
};

export interface SorotProps {
  /** Kotak yang disorot: x, y, lebar, tinggi (px layar). */
  kotak: [number, number, number, number];
  dari: number;
  sampai: number;
  /** Tambahan perbesaran saat potongan layar terangkat. */
  angkat?: number;
  /** Seberapa gelap bagian layar lain. */
  redup?: number;
}

/** Potongan layar terangkat ke arah penonton dengan bingkai kuning, sisanya meredup. */
const Sorot = ({ kotak: [x, y, w, h], dari, sampai, angkat = 0.05, redup = 0.5, isi }: SorotProps & { isi: ReactNode }) => {
  const frame = useCurrentFrame();
  const s = useContext(PoseKini);
  if (frame < dari || frame >= sampai) return null;
  const naik = Math.min(9, (sampai - dari) * 0.45);
  const turun = Math.min(6, (sampai - dari) * 0.3);
  const e = interpolate(frame, [dari, dari + naik, sampai - turun, sampai], [0, 1, 1, 0], { ...jepit, easing: Easing.bezier(0.2, 0.9, 0.25, 1) });
  const p = 9;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 6, background: W.navy, opacity: redup * e }} />
      <div
        style={{
          position: 'absolute',
          left: x - p,
          top: y - p,
          width: w + 2 * p,
          height: h + 2 * p,
          borderRadius: 14,
          transform: `scale(${1 + angkat * e})`,
          boxShadow: `0 ${18 * e}px ${46 * e}px #050b2199`,
        }}
      >
        <div style={{ position: 'absolute', inset: 0, borderRadius: 14, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: p - x, top: p - y, width: 1280, height: 800 }}>{isi}</div>
        </div>
        <div style={{ position: 'absolute', inset: -4 / s, borderRadius: 14 + 4 / s, border: `${5 / s}px solid ${W.kuning}`, opacity: e }} />
      </div>
    </>
  );
};

export interface KursorProps {
  /** Titik yang dilalui: frame, x, y. */
  titik: [number, number, number][];
  klik: number[];
}
const Kursor = ({ titik, klik }: KursorProps) => {
  const frame = useCurrentFrame();
  const s = useContext(PoseKini);
  const awal = titik[0][0];
  const akhir = titik[titik.length - 1][0];
  if (frame < awal || frame > akhir + 14) return null;
  const waktu = titik.map((t) => t[0]);
  const jalan = { ...jepit, easing: Easing.bezier(0.45, 0, 0.15, 1) };
  const x = titik.length > 1 ? interpolate(frame, waktu, titik.map((t) => t[1]), jalan) : titik[0][1]; // prettier-ignore
  const y = titik.length > 1 ? interpolate(frame, waktu, titik.map((t) => t[2]), jalan) : titik[0][2]; // prettier-ignore
  const k = 1 / Math.max(s, 0.9);
  const tekan = klik.reduce((t, f) => Math.max(t, interpolate(frame, [f - 3, f, f + 6], [0, 1, 0], jepit)), 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: interpolate(frame, [awal, awal + 5, akhir + 6, akhir + 14], [0, 1, 1, 0], jepit) }}>
      {klik.map((f) => {
        const t = interpolate(frame, [f, f + 16], [0, 1], { ...jepit, easing: Easing.out(Easing.cubic) });
        if (t <= 0 || t >= 1) return null;
        const r = (20 + 90 * t) * k;
        return (
          <div
            key={f}
            style={{
              position: 'absolute',
              left: -r,
              top: -r,
              width: 2 * r,
              height: 2 * r,
              borderRadius: '50%',
              border: `${9 * k * (1 - t) + 1}px solid ${W.kuning}`,
              opacity: 1 - t,
            }}
          />
        );
      })}
      <svg
        viewBox="0 0 30 36"
        style={{ position: 'absolute', left: -3 * k, top: -3 * k, width: 72 * k, height: 86 * k, scale: String(1 - 0.18 * tekan), transformOrigin: '10% 8%' }}
      >
        <path d="M2.5 2.5 L2.5 27 L9.2 21 L13.6 31.4 L18.2 29.4 L13.9 19.4 L23 18.8 Z" fill="#fff" stroke={W.navy} strokeWidth={2.2} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

export interface PanggungProps {
  adegan: NomorAdegan;
  /** Isi layar laptop, 1280 x 800. */
  layar: ReactNode;
  sorot?: SorotProps[];
  kursor?: KursorProps[];
  bukaan?: number;
  nyala?: number;
  /** Lapisan di atas laptop: judul, subtitle, tabel. */
  children?: ReactNode;
}

export const Panggung = ({ adegan, layar, sorot = [], kursor = [], bukaan = 0, nyala = 1, children }: PanggungProps) => {
  const frame = useCurrentFrame();
  const waktu = mulaiAdegan(adegan) + frame;
  const awal = awalKamera(adegan);
  const kamera = kameraPada(frame, awal, RUTE[adegan]);
  const lalu = kameraPada(Math.max(0, frame - 1), awal, RUTE[adegan]);
  const laju = Math.abs(Math.log(kamera.s / lalu.s)) + Math.hypot(kamera.x - lalu.x, kamera.y - lalu.y, (kamera.cy - lalu.cy) / kamera.s) / 1100;
  // Cahaya berdenyut mengikuti ketukan sejak musiknya masuk di frame 162.
  const ketuk = waktu < 162 ? 0 : Math.exp(-(((waktu - 162) / 30) % (60 / 105)) * 5);
  const dekat = interpolate(kamera.s, [0.82, 1.15], [0, 1], jepit);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(900px 760px at 50% 880px, ${W.tua} 0, #0f2660 45%, ${W.navy} 76%, ${W.gelap} 100%)`, overflow: 'hidden' }}>
      <Lantai waktu={waktu} />
      <GarisLaju laju={laju} waktu={waktu} />
      <PoseKini.Provider value={kamera.s}>
        <Laptop kamera={kamera} bukaan={bukaan} nyala={nyala * (0.78 + 0.22 * ketuk)}>
          <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 6, background: W.gelap }}>{layar}</div>
          {sorot.map((k) => (
            <Sorot key={k.dari} {...k} isi={layar} />
          ))}
          {kursor.map((k) => (
            <Kursor key={k.titik[0][0]} {...k} />
          ))}
        </Laptop>
      </PoseKini.Provider>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 610, opacity: dekat, background: `linear-gradient(${W.navy} 73%, ${W.navy}00)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 620, background: `linear-gradient(${W.navy}00, ${W.navy} 20%)`, opacity: 0.55 + 0.45 * dekat }} />
      {children}
    </AbsoluteFill>
  );
};
