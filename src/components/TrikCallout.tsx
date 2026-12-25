import { useEffect, useState } from 'react';
import { DRILL_SIZE, drillPath, headline, loadTrikTiu, nudgeLine, trikPath, type TrikNudge, type TrikTopik } from '../domain/trik';
import { RichText } from './RichText';
import { VideoLink } from './VideoLink';

/** A TIU type's written tricks, loaded on first use. Undefined while loading or when the page does not cover it. */
function useTrikTopik(topic: string): TrikTopik | undefined {
  const [got, setGot] = useState<{ topic: string; t?: TrikTopik }>();
  useEffect(() => {
    let live = true;
    void loadTrikTiu().then((m) => live && setGot({ topic, t: m.TRIK_TIU.find((x) => x.topic === topic) }));
    return () => {
      live = false;
    };
  }, [topic]);
  return got?.topic === topic ? got.t : undefined;
}

const link = 'text-brand-600 underline dark:text-brand-300';

/**
 * "Trik cepat" under a TIU explanation: the type's first trick, the time taken against the target,
 * and links to all its tricks and to its video at the quick way. `saran` is the Buku Kesalahan form, after "Kehabisan waktu" or
 * "Salah hitung": a pointer to the trick to start from.
 */
export function TrikCallout({ nudge, variant = 'pembahasan' }: { nudge: TrikNudge; variant?: 'pembahasan' | 'saran' }) {
  const t = useTrikTopik(nudge.topic);
  if (!t) return null;
  const x = headline(t);
  // A new tab, so a practice or review in progress stays where it is.
  const all = (
    <a className={link} href={`#${trikPath(t.topic)}`} target="_blank" rel="noreferrer">
      Lihat {t.trik.length} trik {t.topic} (tab baru)
    </a>
  );
  const video = <VideoLink subtest="TIU" topic={t.topic} bab="Cara cepat" newTab />;
  if (variant === 'saran')
    return (
      <div className="mt-2 rounded-lg border-l-[3px] border-tiu bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800/60" role="note" aria-label="Saran trik">
        <b>Ada cara lebih cepat.</b> Tipe {t.topic} punya {t.trik.length} trik. Mulai dari "{x.title}". {all} {video}
      </div>
    );
  return (
    <aside className="mt-3 rounded-lg border-l-[3px] border-tiu bg-slate-50 px-3 py-2.5 dark:bg-slate-800/60" aria-label="Trik cepat">
      <div className="font-semibold">
        Trik cepat: {x.title}
        {x.cepat && <span className="font-normal text-slate-600 dark:text-slate-400"> · ±{x.cepat.detik} detik</span>}
      </div>
      <div className="mt-0.5 leading-relaxed text-slate-700 dark:text-slate-300">
        <RichText text={x.inti} />
      </div>
      <p className="mt-1 text-slate-700 dark:text-slate-300">{nudgeLine(nudge)}</p>
      <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {all}
        {video}
        <a className={link} href={`#${drillPath(t.topic)}`} target="_blank" rel="noreferrer">
          Drill Kilat {DRILL_SIZE} soal (tab baru)
        </a>
      </p>
    </aside>
  );
}
