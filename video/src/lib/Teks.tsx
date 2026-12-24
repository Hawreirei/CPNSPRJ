import { Fragment } from 'react';
import { Easing, Interactive, interpolate, useCurrentFrame } from 'remotion';
import { NASKAH } from '../naskah';
import { mulaiSuara, type NomorAdegan } from './jadwal';
import { jepit } from './jepit';
import { HURUF, W } from './warna';

const muncul = { ...jepit, easing: Easing.bezier(0.16, 1, 0.3, 1) };

export type Paket = 'trial' | 'langganan';
export interface JudulKe {
  dari: number;
  baris: string[];
  ukuran?: number;
}

/** Label paket dan judul besar di sepertiga atas. Tiap judul naik dari balik garisnya. */
export const Judul = ({
  isi,
  paket,
  paketDari = -99,
  selesai = 9999,
  awalFilm = false,
}: {
  isi: JudulKe[];
  paket?: Paket;
  paketDari?: number;
  selesai?: number;
  awalFilm?: boolean;
}) => {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div name="Judul" style={{ position: 'absolute', left: 80, right: 60, top: 132, fontFamily: HURUF, color: '#fff' }}>
      <div style={{ height: 82 }}>
        {paket && frame >= paketDari ? (
          <Interactive.Div
            name="Label paket"
            style={{
              display: 'inline-block',
              fontWeight: 800,
              fontSize: 36,
              lineHeight: '46px',
              borderRadius: 99,
              padding: '7px 30px 9px',
              background: paket === 'trial' ? W.pucat : W.kuning,
              color: paket === 'trial' ? W.tua : W.navy,
              transformOrigin: '0 50%',
              scale: interpolate(frame, [paketDari, paketDari + 10], [0.6, 1], { ...muncul, output: 'perceptual-scale' }),
              opacity: interpolate(frame, [paketDari, paketDari + 5], [0, 1], jepit),
            }}
          >
            {paket === 'trial' ? 'Trial gratis' : 'Langganan'}
          </Interactive.Div>
        ) : null}
      </div>
      {isi.map(({ dari, baris, ukuran }, i) => {
        const sampai = isi[i + 1]?.dari ?? selesai;
        if (frame < dari || frame >= sampai) return null;
        const besar = ukuran ?? (baris.every((b) => b.length < 14) ? 104 : 92);
        return (
          <div key={dari} style={{ position: 'absolute', left: 0, top: 88, opacity: interpolate(frame, [sampai - 5, sampai], [1, 0], jepit) }}>
            {baris.map((b, k) => (
              <div key={b} style={{ overflow: 'hidden', height: besar * 1.24, marginBottom: -besar * 0.18 }}>
                <div
                  style={{
                    fontSize: besar,
                    lineHeight: 1.16,
                    fontWeight: 800,
                    letterSpacing: '-0.03em',
                    whiteSpace: 'nowrap',
                    translate: `0px ${interpolate(frame, [dari + k * 3, dari + k * 3 + 14], [awalFilm && dari <= 0 ? 0 : 1.15, 0], muncul) * besar}px`,
                  }}
                >
                  {b}
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </Interactive.Div>
  );
};

/** Subtitle mengikuti narasi: kata yang sudah diucapkan putih, yang belum biru muda. */
export const Subtitle = ({ adegan, contoh = true }: { adegan: NomorAdegan; contoh?: boolean }) => {
  const frame = useCurrentFrame();
  const detik = (frame - mulaiSuara(adegan)) / 30;
  const frasa = NASKAH[adegan];
  const i = frasa.reduce((kini, f, k) => (detik >= f[0][1] - 0.12 ? k : kini), -1);
  const akhir = i >= 0 && i === frasa.length - 1 ? frasa[i][frasa[i].length - 1][1] + 1.3 : Infinity;
  return (
    <>
      {contoh ? (
        <div style={{ position: 'absolute', left: 80, top: 1404, fontFamily: HURUF, fontSize: 28, fontWeight: 600, color: W.cincin, opacity: 0.9 }}>Contoh tampilan</div>
      ) : null}
      {i >= 0 && detik < akhir ? (
        <Interactive.Div
          name="Subtitle"
          style={{ position: 'absolute', left: 80, right: 170, top: 1452, fontFamily: HURUF, fontSize: 48, lineHeight: 1.28, fontWeight: 700, textShadow: `0 2px 16px ${W.gelap}` }}
        >
          {frasa[i].map(([kata, mulai], k) => (
            <Fragment key={k}>
              <span style={{ whiteSpace: 'nowrap', color: detik >= mulai - 0.05 ? '#fff' : W.langit }}>{kata}</span>{' '}
            </Fragment>
          ))}
        </Interactive.Div>
      ) : null}
    </>
  );
};
