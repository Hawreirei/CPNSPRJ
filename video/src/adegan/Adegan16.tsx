import { Easing, Img, Interactive, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Gambar, Ganti } from '../lib/Layar';
import { jepit } from '../lib/jepit';
import { Panggung } from '../lib/Panggung';
import { Suara } from '../lib/Suara';
import { Judul } from '../lib/Teks';
import { HURUF, W } from '../lib/warna';

export const Adegan16 = () => {
  const frame = useCurrentFrame();
  return (
    <Panggung
      adegan={16}
      layar={
        <Ganti
          isi={[
            [-1, <Gambar key="a" nama="harga" />],
            [0, <Gambar key="b" nama="landing" />, 'geser'],
          ]}
        />
      }
      sorot={[{ kotak: [88, 503.4, 183, 48], dari: 14, sampai: 38, angkat: 0.1 }]}
      kursor={[
        {
          titik: [
            [4, 420, 640],
            [22, 196, 534],
            [36, 196, 534],
          ],
          klik: [28],
        },
      ]}
    >
      <Judul isi={[{ dari: 0, baris: ['Coba dulu', 'gratis 2 hari'], ukuran: 108 }]} />
      {frame >= 48 ? (
        <Interactive.Div
          name="Alamat web"
          style={{
            position: 'absolute',
            left: 80,
            top: 1252,
            background: W.kuning,
            color: W.navy,
            fontFamily: HURUF,
            fontSize: 82,
            lineHeight: '100px',
            fontWeight: 800,
            letterSpacing: '-0.02em',
            borderRadius: 99,
            padding: '22px 56px 32px',
            transformOrigin: '0 50%',
            opacity: interpolate(frame, [48, 53], [0, 1], jepit),
            scale: interpolate(frame, [48, 66], [0.7, 1], { ...jepit, easing: Easing.bezier(0.2, 1.4, 0.4, 1), output: 'perceptual-scale' }),
          }}
        >
          skorin.pages.dev
        </Interactive.Div>
      ) : null}
      <Img src={staticFile('logo-skorin-putih.svg')} style={{ position: 'absolute', left: 84, top: 1450, height: 88, opacity: interpolate(frame, [62, 74], [0, 1], jepit) }} />
      <Suara
        adegan={16}
        efek={[
          [28, 'klik'],
          [34, 'whoosh'],
          [50, 'denting'],
        ]}
      />
    </Panggung>
  );
};
