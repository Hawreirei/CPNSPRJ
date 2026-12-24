import { Audio } from '@remotion/media';
import { Sequence, staticFile } from 'remotion';
import { mulaiSuara, type NomorAdegan } from './jadwal';

export type Efek = 'whoosh' | 'klik' | 'buka' | 'denting' | 'dentum';
const KERAS: Record<Efek, number> = { whoosh: 0.4, klik: 0.48, buka: 0.5, denting: 0.34, dentum: 0.5 };

/** Narasi adegan dan efek suaranya: [frame, nama efek]. */
export const Suara = ({ adegan, efek = [] }: { adegan: NomorAdegan; efek?: [number, Efek][] }) => (
  <>
    <Sequence from={mulaiSuara(adegan)} name="Narasi" layout="none">
      <Audio src={staticFile(`suara/vo-${String(adegan).padStart(2, '0')}.mp3`)} volume={0.9} />
    </Sequence>
    {efek.map(([dari, nama]) => (
      <Sequence key={`${dari}${nama}`} from={dari} name={`Efek ${nama}`} layout="none">
        <Audio src={staticFile(`suara/${nama}.mp3`)} volume={KERAS[nama]} />
      </Sequence>
    ))}
  </>
);
