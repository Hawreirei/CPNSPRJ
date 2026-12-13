import { useEffect, useState } from 'react';
import { db, getSettings, saveSettings } from '../db';
import type { Attempt, ReviewItem, Settings } from '../domain/types';
import { activityDays, badgeLabel, dayKey, earnedBadges, endPause, isStudyDay, startPause, streak } from '../engine/streak';
import { addDays } from '../engine/srs';

/** Store badges not yet earned and return them; read fresh inside one transaction so each is announced once. */
async function award(ids: string[], now: number): Promise<string[]> {
  return db.transaction('rw', db.meta, async () => {
    const s = await getSettings();
    if (s.streak?.off) return [];
    const have = new Set(s.streak?.earned?.map((e) => e.id));
    const fresh = ids.filter((id) => !have.has(id));
    if (fresh.length) await saveSettings({ streak: { ...s.streak, earned: [...(s.streak?.earned ?? []), ...fresh.map((id) => ({ id, at: now }))] } });
    return fresh;
  });
}

const setPauses = async (update: typeof startPause) => {
  const s = await getSettings();
  await saveSettings({ streak: { ...s.streak, pauses: update(s.streak?.pauses, Date.now()) } });
};

/** Days in a row with study, a pause for sick days or holidays, and badges. Nothing when switched off. */
export function StreakCard({
  settings,
  attempts,
  reviews,
  reviewDays,
  now,
  className = '',
}: {
  settings: Settings;
  attempts: Attempt[];
  reviews: ReviewItem[];
  reviewDays: string[];
  now: number;
  className?: string;
}) {
  const [news, setNews] = useState<string[]>([]);
  const off = !!settings.streak?.off;
  const days = activityDays(attempts, reviews, reviewDays);
  const s = streak(days, settings.studyPlan, settings.streak?.pauses, now);
  const ids = earnedBadges({ streakDays: s.days, attempts, counts: settings.counts });
  const earned = settings.streak?.earned ?? [];
  const pending = ids.filter((id) => !earned.some((e) => e.id === id)).join(',');

  useEffect(() => {
    if (off || !pending) return;
    // Not cancelled on unmount: the badges are stored either way, so they must be announced.
    void award(pending.split(','), now).then((fresh) => {
      if (fresh.length) setNews((n) => [...n, ...fresh]);
    });
  }, [off, pending, now]);

  if (off || (!days.size && !earned.length)) return null;

  const status = s.paused
    ? 'Streak sedang dijeda. Hari selama jeda tidak memutus streak.'
    : s.activeToday
      ? 'Hari ini sudah tercatat.'
      : !isStudyDay(now, settings.studyPlan)
        ? 'Hari ini bukan hari belajar dalam rencana Anda; streak tetap aman.'
        : s.days > 0
          ? 'Satu latihan, ujian, atau ulangan hari ini menambah streak.'
          : 'Mulai kapan saja: satu latihan, ujian, atau ulangan sudah dihitung.';

  // The last seven days, oldest first, for the row of dots.
  const week = Array.from({ length: 7 }, (_, i) => addDays(now, i - 6)).map((t) => ({ t, on: days.has(dayKey(t)) }));
  const shown = earned.slice(-3).reverse();

  return (
    <section className={`flex flex-wrap items-center gap-x-3 gap-y-2 text-sm ${className}`} aria-labelledby="streak-title">
      <h2 id="streak-title" className="sr-only">
        Konsistensi belajar
      </h2>
      <p className="text-slate-600 dark:text-slate-400" title={status}>
        <b className="font-bold text-navy tabular-nums dark:text-slate-100">{s.days}</b> hari beruntun
        <span className="sr-only">. {status}</span>
      </p>
      {/* The last seven days, today last and in yellow once it counts. */}
      <ol className="flex gap-1" aria-label="Tujuh hari terakhir">
        {week.map(({ t, on }, i) => (
          <li key={t} title={new Date(t).toLocaleDateString('id-ID', { weekday: 'long' })}>
            <span aria-hidden className={`block h-3.5 w-3.5 rounded-[4px] ${on ? (i === 6 ? 'bg-kuning' : 'bg-navy dark:bg-slate-100') : 'bg-slate-200 dark:bg-slate-800'}`} />
            <span className="sr-only">
              {new Date(t).toLocaleDateString('id-ID', { weekday: 'long' })}: {on ? 'belajar' : 'tidak ada aktivitas'}
            </span>
          </li>
        ))}
      </ol>
      <button
        className="text-xs font-semibold text-slate-600 underline-offset-2 hover:underline dark:text-slate-400"
        onClick={() => void setPauses(s.paused ? endPause : startPause)}
      >
        {s.paused ? 'Lanjutkan streak' : 'Jeda streak'}
      </button>
      {s.paused && <span className="badge bg-kuning-pucat text-navy dark:bg-tanah dark:text-tanah-teks">dijeda</span>}

      {/* Always rendered, so screen readers hear new badges; no animation. */}
      <div role="status" aria-live="polite" className={news.length ? 'basis-full' : 'sr-only'}>
        {news.length > 0 && (
          <div className="strip text-xs">
            <span className="flex-1">Lencana baru: {news.map(badgeLabel).join(', ')}.</span>
            <button className="btn btn-sm" onClick={() => setNews([])}>
              Tutup
            </button>
          </div>
        )}
      </div>

      {/* While new badges are announced they are not listed a second time. */}
      {earned.length > 0 && !news.length && (
        <details className="relative text-xs">
          <summary className="cursor-pointer font-semibold text-slate-600 dark:text-slate-400">Lencana ({earned.length})</summary>
          <div className="absolute right-0 z-10 mt-1 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900">
            {earned.length > shown.length && (
              <div className="muted mb-1">
                {shown.length} terbaru dari {earned.length}
              </div>
            )}
            <ul className="flex flex-wrap gap-1.5">
              {shown.map((e) => (
                <li key={e.id} className="badge border border-slate-300 dark:border-slate-600">
                  {badgeLabel(e.id)}
                </li>
              ))}
            </ul>
          </div>
        </details>
      )}
    </section>
  );
}
