import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { subtestClass } from '../components/subtest';
import { PageHeader, ProgressBar } from '../components/ui';
import { db } from '../db';
import { SUBTEST_NAMES } from '../domain/blueprint';
import type { VideoView } from '../domain/types';
import { fmtClock, fmtLength, videoPath, VIDEOS, type VideoRef } from '../domain/video';

const SUBTESTS: VideoRef['subtest'][] = ['TWK', 'TIU', 'TKP'];

function Row({ v, view }: { v: VideoRef; view?: VideoView }) {
  return (
    <li className="border-b border-slate-200 dark:border-slate-800">
      <Link to={videoPath(v)} className="flex items-center gap-3 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60">
        <span
          aria-hidden
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${view?.finishedAt ? 'bg-lulus/12 text-lulus' : 'bg-navy text-white dark:bg-slate-700'}`}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill={view?.finishedAt ? 'none' : 'currentColor'} stroke={view?.finishedAt ? 'currentColor' : 'none'} strokeWidth={3}>
            <path d={view?.finishedAt ? 'm5 12.5 4.5 4.5L19 7.5' : 'M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z'} />
          </svg>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] leading-snug font-bold">{v.topic}</span>
          {view && (
            <span className={`block text-[13px] ${view.finishedAt ? 'text-lulus' : 'text-slate-600 dark:text-slate-400'}`}>
              {view.finishedAt ? 'Sudah ditonton' : `Ditonton sampai ${fmtClock(view.farSec)}`}
            </span>
          )}
        </span>
        <span className="muted text-[13px] tabular-nums">
          <span aria-hidden>{fmtClock(v.durationSec)}</span>
          <span className="sr-only">{fmtLength(v.durationSec)}</span>
        </span>
      </Link>
    </li>
  );
}

/**
 * Video Pembahasan (#180): every video per sub-test, with how far it was watched. A list of links, no
 * player and no posters, so it costs no quota; each opens the Materi page that plays the video.
 */
export default function Videos() {
  const views = useLiveQuery(async () => new Map((await db.videoViews.toArray()).map((v) => [v.videoId, v])), []);
  if (!views) return null;
  const done = (vs: VideoRef[]) => vs.filter((v) => views.get(v.id)?.finishedAt).length;
  return (
    <div className="space-y-6">
      <PageHeader
        title="Video Pembahasan"
        description="Video pendek per tipe soal, paling lama 2 menit dan tanpa suara narasi. Pilih satu untuk membukanya di halaman materinya; video baru diunduh saat Anda menekan putar."
      />
      <div className="max-w-md space-y-1.5">
        <p className="text-sm">
          <b className="tabular-nums">{done(VIDEOS)}</b> dari {VIDEOS.length} video sudah ditonton
        </p>
        <ProgressBar value={done(VIDEOS)} max={VIDEOS.length} tone="green" />
      </div>
      {SUBTESTS.map((s) => {
        const list = VIDEOS.filter((v) => v.subtest === s);
        return (
          <section key={s} aria-labelledby={`video-${s}`}>
            <h2 id={`video-${s}`} className="flex flex-wrap items-baseline gap-x-2 border-b-2 border-navy pb-2 dark:border-slate-300">
              <span className={`st ${subtestClass(s)}`}>{s}</span>
              <span className="text-[15px]">{SUBTEST_NAMES[s].replace(/^Tes /, '')}</span>
              <span className="muted ml-auto text-[13px] font-normal tabular-nums">
                {done(list)}/{list.length} ditonton
              </span>
            </h2>
            <ul className="grid gap-x-10 md:grid-cols-2">
              {list.map((v) => (
                <Row key={v.id} v={v} view={views.get(v.id)} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
