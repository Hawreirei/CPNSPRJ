/**
 * Drill Kilat's clock for one question: a ring that fills towards the target and turns amber past
 * it. It never stops the question; the time keeps counting and is recorded.
 */
export function TimeRing({ seconds, target, size = 64 }: { seconds: number; target: number; size?: number }) {
  const over = seconds > target;
  const r = 26;
  const c = 2 * Math.PI * r;
  const share = Math.min(1, seconds / target);
  return (
    <div className="flex items-center gap-3">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0 -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" strokeWidth="6" className="stroke-slate-200 dark:stroke-slate-700" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - share)}
          className={over ? 'stroke-amber-500' : 'stroke-tiu'}
        />
      </svg>
      <p className="text-sm leading-tight">
        <b className={`block text-lg tabular-nums ${over ? 'text-amber-800 dark:text-amber-300' : ''}`}>
          {seconds} <span className="text-sm font-semibold">dari {target} detik</span>
        </b>
        <span className="muted text-xs">{over ? 'Lewat target. Waktu tetap dicatat; selesaikan soalnya.' : 'Target waktu soal ini'}</span>
      </p>
    </div>
  );
}
