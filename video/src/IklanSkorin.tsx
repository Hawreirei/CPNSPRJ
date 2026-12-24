import { Audio } from '@remotion/media';
import { AbsoluteFill, interpolate, Series, staticFile } from 'remotion';
import { Adegan01 } from './adegan/Adegan01';
import { Adegan02 } from './adegan/Adegan02';
import { Adegan03 } from './adegan/Adegan03';
import { Adegan04 } from './adegan/Adegan04';
import { Adegan05 } from './adegan/Adegan05';
import { Adegan06 } from './adegan/Adegan06';
import { Adegan07 } from './adegan/Adegan07';
import { Adegan08 } from './adegan/Adegan08';
import { Adegan09 } from './adegan/Adegan09';
import { Adegan12 } from './adegan/Adegan12';
import { Adegan13 } from './adegan/Adegan13';
import { Adegan15 } from './adegan/Adegan15';
import { Adegan16 } from './adegan/Adegan16';
import { FPS, LAMA, LAMA_SUARA, mulaiAdegan, mulaiSuara, URUTAN } from './lib/jadwal';

const BICARA = URUTAN.map((n) => {
  const dari = mulaiAdegan(n) + mulaiSuara(n);
  return [dari, dari + LAMA_SUARA[n] * FPS - 6] as const;
});
/** Musik mengecil selama ada narasi, lalu naik lagi di sela-selanya. */
const kerasMusik = (frame: number) => {
  const bicara = BICARA.reduce(
    (t, [dari, ke]) => Math.max(t, interpolate(frame, [dari - 8, dari, ke, ke + 10], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })),
    0,
  );
  return 0.36 - 0.21 * bicara;
};

export const IklanSkorin = () => (
  <AbsoluteFill>
    <Series>
      <Series.Sequence name="1. Tiga ambang batas" durationInFrames={LAMA[1]}>
        <Adegan01 />
      </Series.Sequence>
      <Series.Sequence name="2. Satu web, semua latihan" durationInFrames={LAMA[2]}>
        <Adegan02 />
      </Series.Sequence>
      <Series.Sequence name="3. Trial gratis" durationInFrames={LAMA[3]}>
        <Adegan03 />
      </Series.Sequence>
      <Series.Sequence name="4. Simulasi CAT" durationInFrames={LAMA[4]}>
        <Adegan04 />
      </Series.Sequence>
      <Series.Sequence name="5. Laporan skor" durationInFrames={LAMA[5]}>
        <Adegan05 />
      </Series.Sequence>
      <Series.Sequence name="6. Pembahasan dan Tanya AI" durationInFrames={LAMA[6]}>
        <Adegan06 />
      </Series.Sequence>
      <Series.Sequence name="7. Buku Kesalahan dan progres" durationInFrames={LAMA[7]}>
        <Adegan07 />
      </Series.Sequence>
      <Series.Sequence name="8. Materi TWK dan TKP" durationInFrames={LAMA[8]}>
        <Adegan08 />
      </Series.Sequence>
      <Series.Sequence name="9. Materi TIU" durationInFrames={LAMA[9]}>
        <Adegan09 />
      </Series.Sequence>
      <Series.Sequence name="12. Berlangganan" durationInFrames={LAMA[12]}>
        <Adegan12 />
      </Series.Sequence>
      <Series.Sequence name="13. 21 set" durationInFrames={LAMA[13]}>
        <Adegan13 />
      </Series.Sequence>
      <Series.Sequence name="15. Harga" durationInFrames={LAMA[15]}>
        <Adegan15 />
      </Series.Sequence>
      <Series.Sequence name="16. Ajakan" durationInFrames={LAMA[16]}>
        <Adegan16 />
      </Series.Sequence>
    </Series>
    <Audio src={staticFile('suara/musik.mp3')} volume={kerasMusik} />
  </AbsoluteFill>
);
