import { loadFont } from '@remotion/fonts';
import { Composition, Folder, staticFile } from 'remotion';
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
import { IklanSkorin } from './IklanSkorin';
import { FPS, LAMA, TOTAL } from './lib/jadwal';
import { HURUF } from './lib/warna';

void loadFont({ family: HURUF, url: staticFile('font/plus-jakarta-sans-latin-wght-normal.woff2'), weight: '200 800' });

const UKURAN = { fps: FPS, width: 1080, height: 1920 };

export const Root = () => (
  <>
    <Composition id="IklanSkorin" component={IklanSkorin} durationInFrames={TOTAL} {...UKURAN} />
    <Folder name="Adegan">
      <Composition id="Adegan01" component={Adegan01} durationInFrames={LAMA[1]} {...UKURAN} />
      <Composition id="Adegan02" component={Adegan02} durationInFrames={LAMA[2]} {...UKURAN} />
      <Composition id="Adegan03" component={Adegan03} durationInFrames={LAMA[3]} {...UKURAN} />
      <Composition id="Adegan04" component={Adegan04} durationInFrames={LAMA[4]} {...UKURAN} />
      <Composition id="Adegan05" component={Adegan05} durationInFrames={LAMA[5]} {...UKURAN} />
      <Composition id="Adegan06" component={Adegan06} durationInFrames={LAMA[6]} {...UKURAN} />
      <Composition id="Adegan07" component={Adegan07} durationInFrames={LAMA[7]} {...UKURAN} />
      <Composition id="Adegan08" component={Adegan08} durationInFrames={LAMA[8]} {...UKURAN} />
      <Composition id="Adegan09" component={Adegan09} durationInFrames={LAMA[9]} {...UKURAN} />
      <Composition id="Adegan12" component={Adegan12} durationInFrames={LAMA[12]} {...UKURAN} />
      <Composition id="Adegan13" component={Adegan13} durationInFrames={LAMA[13]} {...UKURAN} />
      <Composition id="Adegan15" component={Adegan15} durationInFrames={LAMA[15]} {...UKURAN} />
      <Composition id="Adegan16" component={Adegan16} durationInFrames={LAMA[16]} {...UKURAN} />
    </Folder>
  </>
);
