import { Easing, Interactive, interpolate, useCurrentFrame } from 'remotion';
import { Gulung } from '../lib/Layar';
import { jepit } from '../lib/jepit';
import { Panggung } from '../lib/Panggung';
import { Suara } from '../lib/Suara';
import { Judul, Subtitle } from '../lib/Teks';
import { HURUF, W } from '../lib/warna';

const naik = { ...jepit, easing: Easing.bezier(0.2, 0.7, 0.1, 1) };

const Angka = ({ nilai, satuan, dari, top, warna }: { nilai: string; satuan: string; dari: number; top: number; warna: string }) => {
  const frame = useCurrentFrame();
  if (frame < dari) return null;
  return (
    <Interactive.Div
      name={`Angka ${satuan}`}
      style={{
        position: 'absolute',
        left: 80,
        top,
        display: 'flex',
        alignItems: 'baseline',
        gap: 26,
        fontFamily: HURUF,
        fontWeight: 800,
        letterSpacing: '-0.04em',
        color: '#fff',
        opacity: interpolate(frame, [dari, dari + 6], [0, 1], jepit),
        translate: `0px ${interpolate(frame, [dari, dari + 16], [60, 0], naik)}px`,
      }}
    >
      <span style={{ fontSize: 194, lineHeight: 1, color: warna, fontVariantNumeric: 'tabular-nums' }}>{nilai}</span>
      <span style={{ fontSize: 84, lineHeight: 1 }}>{satuan}</span>
    </Interactive.Div>
  );
};

export const Adegan13 = () => {
  const frame = useCurrentFrame();
  const set = Math.round(interpolate(frame, [12, 44], [2, 21], naik));
  const soal = Math.round(interpolate(frame, [62, 104], [22, 231], naik)) * 10;
  return (
    <Panggung adegan={13} layar={<Gulung panjang="paidTall" menu="setsPaid" y={interpolate(frame, [0, 138], [1054, 0], { ...jepit, easing: Easing.bezier(0.4, 0, 0.4, 1) })} />}>
      <Judul paket="langganan" isi={[]} />
      <Angka nilai={String(set)} satuan="set tryout" dari={6} top={222} warna={W.kuning} />
      <Angka nilai={soal.toLocaleString('id-ID')} satuan="soal" dari={58} top={412} warna="#fff" />
      <Subtitle adegan={13} />
      <Suara
        adegan={13}
        efek={[
          [44, 'denting'],
          [102, 'denting'],
        ]}
      />
    </Panggung>
  );
};
