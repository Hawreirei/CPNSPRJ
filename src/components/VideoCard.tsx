import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/context';
import { recordView } from '../engine/videoViews';
import { SAAS } from '../lib/supabase';
import { CHAPTER_LABELS, fmtClock, fmtLength, fmtMB, fmtSpeed, videoSource, videoState, type VideoMateri } from '../domain/video';

/** The heading takes the colour of the video's sub-test, as the pages around it do. */
const ACCENT: Record<VideoMateri['subtest'], string> = { TIU: 'text-tiu', TWK: 'text-twk', TKP: 'text-tkp' };

const SPEEDS = [1, 1.25, 1.5];
/** While playing, progress is saved once per this many seconds watched (and on pause, end and leaving), not on every tick. */
const SAVE_EVERY_S = 15;

/** iOS Safari plays full screen only through the video's own player. */
type IosVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };
/** Not in every DOM typing: locking the screen to landscape while the video fills it (Android). */
type Orientation = ScreenOrientation & { lock?: (o: 'landscape') => Promise<void>; unlock?: () => void };

function useOnline(): boolean {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    addEventListener('online', up);
    addEventListener('offline', down);
    return () => {
      removeEventListener('online', up);
      removeEventListener('offline', down);
    };
  }, []);
  return online;
}

const MESSAGE: Record<'premium' | 'account' | 'offline', string> = {
  premium: 'Video ini untuk pelanggan. Naskahnya tetap bisa dibaca di bawah.',
  account: 'Video ini tersedia di SKORIN dengan akun pelanggan. Naskahnya tetap bisa dibaca di bawah.',
  offline: 'Butuh koneksi internet untuk memutar video. Naskahnya tetap bisa dibaca di bawah.',
};

/**
 * A Video Pembahasan (#177): the poster until Play is pressed, so nothing is downloaded before (the size
 * is on the card); chapters to jump to; speed; full screen, which on a phone also turns the screen to
 * landscape so the 16:9 video fills it; and the script, for those who cannot play it.
 * Opened from a link elsewhere (#180), `bab` names the chapter: the card comes into view and Play starts there.
 */
export function VideoCard({ v, bab }: { v: VideoMateri; bab?: string | null }) {
  const { paid } = useAuth();
  const online = useOnline();
  const state = videoState(v, { saas: SAAS, paid, online });
  const ref = useRef<IosVideo>(null);
  const [started, setStarted] = useState(false);
  const [error, setError] = useState<string>();
  const [speed, setSpeed] = useState(1);
  const [now, setNow] = useState(0);
  const seekTo = useRef<number | undefined>(undefined);
  const resigned = useRef(false);
  const card = useRef<HTMLElement>(null);
  const start = v.chapters.find((c) => c.label === bab);
  /** Farthest second played here, and up to where it was saved. */
  const far = useRef(0);
  const saved = useRef(0);
  const base = import.meta.env.BASE_URL;
  const titleId = `video-${v.id}`;

  /** Load (once) and play, from `at` seconds if given; the first time, from the linked chapter otherwise. */
  async function play(at?: number) {
    const el = ref.current;
    if (!el || state !== 'ready') return;
    setError(undefined);
    if (started) {
      if (at !== undefined) el.currentTime = at;
      void el.play().catch(() => undefined);
      return;
    }
    seekTo.current = at ?? start?.at;
    try {
      el.src = await videoSource(v);
      setStarted(true);
      void el.play().catch(() => undefined);
    } catch {
      setError('Video belum bisa dibuka. Periksa koneksi, lalu coba lagi.');
    }
  }

  async function fullscreen() {
    const el = ref.current;
    if (!el) return;
    if (!started) await play();
    if (el.requestFullscreen && document.fullscreenEnabled) await el.requestFullscreen().catch(() => undefined);
    else el.webkitEnterFullscreen?.();
  }

  // Full screen by our button or the player's own: turn a phone to landscape, and back after.
  useEffect(() => {
    const change = () => {
      const o = screen.orientation as Orientation | undefined;
      if (document.fullscreenElement && document.fullscreenElement === ref.current) void o?.lock?.('landscape').catch(() => undefined);
      else if (!document.fullscreenElement) o?.unlock?.();
    };
    document.addEventListener('fullscreenchange', change);
    return () => document.removeEventListener('fullscreenchange', change);
  }, []);

  useEffect(() => {
    if (ref.current) ref.current.playbackRate = speed;
  }, [speed]);

  useEffect(() => {
    if (start) card.current?.scrollIntoView({ block: 'start' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start?.label]);

  /** Keep how far the video was watched: every SAVE_EVERY_S, or right away when `now`. */
  function save(now = false) {
    if (far.current - saved.current < (now ? 1 : SAVE_EVERY_S)) return;
    saved.current = far.current;
    void recordView(v.id, far.current, v.durationSec);
  }

  // Leaving the page or the tab while it plays.
  useEffect(() => {
    const hidden = () => document.visibilityState === 'hidden' && save(true);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      save(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function ticked(sec: number) {
    setNow(sec);
    far.current = Math.max(far.current, sec);
    save();
  }

  function loaded() {
    const el = ref.current;
    if (!el) return;
    el.playbackRate = speed;
    if (seekTo.current !== undefined) el.currentTime = seekTo.current;
    seekTo.current = undefined;
  }

  // A signed URL that ran out (premium) is asked for again, once, and the video goes on where it was.
  async function failed() {
    const el = ref.current;
    if (!el || !started) return;
    if (v.access === 'premium' && !resigned.current) {
      resigned.current = true;
      const at = el.currentTime;
      try {
        seekTo.current = at;
        el.src = await videoSource(v);
        void el.play().catch(() => undefined);
        return;
      } catch {
        /* reported below */
      }
    }
    setError('Video belum bisa diputar. Periksa koneksi, lalu coba lagi.');
  }

  const current = started ? v.chapters.findLast((c) => now >= c.at) : start;

  return (
    <section ref={card} className="card scroll-mt-20 overflow-hidden p-0 sm:p-0 md:scroll-mt-4" aria-labelledby={titleId}>
      <div className="relative aspect-video bg-slate-900">
        <video
          ref={ref}
          className="absolute inset-0 h-full w-full"
          poster={`${base}${v.poster}`}
          preload="none"
          playsInline
          controls={started}
          aria-label={`Video pembahasan ${v.topic}`}
          onLoadedMetadata={loaded}
          onTimeUpdate={(e) => ticked(e.currentTarget.currentTime)}
          onPause={() => save(true)}
          onEnded={() => save(true)}
          onError={() => void failed()}
        >
          <track kind="captions" srcLang="id" label="Keterangan suara" src={`${base}${v.captions}`} />
        </video>
        {!started &&
          (state === 'ready' ? (
            <button
              type="button"
              className="group absolute inset-0 grid place-items-center"
              aria-label={`Putar video ${v.topic}${start?.at ? ` dari bab ${start.label}` : ''}, ${fmtLength(v.durationSec)}`}
              onClick={() => void play()}
            >
              <span aria-hidden className="grid h-16 w-16 place-items-center rounded-full bg-navy/85 text-white shadow-lg transition-colors group-hover:bg-navy sm:h-20 sm:w-20">
                <svg viewBox="0 0 24 24" className="ml-1 h-8 w-8 sm:h-9 sm:w-9" fill="currentColor">
                  <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
                </svg>
              </span>
              {!!start?.at && (
                <span className="absolute bottom-3 rounded-lg bg-navy px-3 py-1.5 text-[13.5px] font-semibold text-white shadow">
                  Mulai dari {start.label} ({fmtClock(start.at)})
                </span>
              )}
            </button>
          ) : (
            <p className="absolute inset-x-3 bottom-3 rounded-lg bg-white/95 px-3 py-2 text-[13.5px] leading-snug text-navy shadow sm:inset-x-auto sm:left-4 sm:max-w-md dark:bg-slate-900/95 dark:text-slate-100">
              {MESSAGE[state]}
              {state === 'premium' && (
                <>
                  {' '}
                  <Link className="font-semibold text-brand-600 underline dark:text-brand-300" to="/akun">
                    Lihat paket
                  </Link>
                </>
              )}
            </p>
          ))}
      </div>

      <div className="space-y-3 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h3 id={titleId} className={`text-xs font-extrabold tracking-wide uppercase ${ACCENT[v.subtest]}`}>
            Video pembahasan
          </h3>
          <span className="muted text-[13px] tabular-nums">
            {fmtClock(v.durationSec)} · {fmtMB(v.bytes)} · tanpa suara narasi
          </span>
          <div className="flex items-center gap-2 sm:ml-auto">
            <label className="flex items-center gap-1.5 text-[13px]">
              <span className="muted">Kecepatan</span>
              <select className="input w-auto py-1 pr-7 text-[13px]" value={speed} onChange={(e) => setSpeed(+e.target.value)}>
                {SPEEDS.map((s) => (
                  <option key={s} value={s}>
                    {fmtSpeed(s)}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="btn btn-sm" disabled={state !== 'ready'} onClick={() => void fullscreen()}>
              Layar penuh
            </button>
          </div>
        </div>
        <p className="hidden text-[13px] leading-snug text-slate-700 pointer-coarse:portrait:block dark:text-slate-300">
          Di HP: tekan <b>Layar penuh</b>, lalu miringkan HP supaya video memenuhi layar.
        </p>
        {error && (
          <p role="alert" className="text-[13.5px] text-red-700 dark:text-red-300">
            {error}
          </p>
        )}

        <ol className="flex flex-wrap gap-1.5" aria-label="Bab video">
          {v.chapters.map((c) => {
            const on = current === c;
            return (
              <li key={c.label}>
                <button
                  type="button"
                  disabled={state !== 'ready'}
                  aria-current={on ? 'true' : undefined}
                  className={`rounded-md border px-2 py-0.5 text-[13px] disabled:opacity-60 ${
                    on
                      ? 'border-navy bg-navy font-bold text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                      : 'border-slate-300 hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-800'
                  }`}
                  onClick={() => void play(c.at)}
                >
                  <span className="tabular-nums opacity-75">{fmtClock(c.at)}</span> {c.label}
                </button>
              </li>
            );
          })}
        </ol>

        <details className="text-[14px] leading-relaxed">
          <summary className="cursor-pointer text-[13.5px] font-semibold text-brand-600 dark:text-brand-300">Baca naskah</summary>
          <div className="mt-2 space-y-2.5">
            {CHAPTER_LABELS.filter((l) => v.naskah[l]?.length).map((l) => (
              <div key={l}>
                <b className="text-xs font-extrabold tracking-wide text-slate-600 uppercase dark:text-slate-400">{l}</b>
                <ul className="mt-0.5 space-y-1">
                  {v.naskah[l]!.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      </div>
    </section>
  );
}
