import type { ReactNode } from 'react';
import { specOf } from '../domain/examPackage';
import { subtestBar, subtestClass, type BoardRow } from './subtest';

const SUBTEST_NAME: Partial<Record<string, string>> = {
  TWK: 'Wawasan Kebangsaan',
  TIU: 'Intelegensia Umum',
  TKP: 'Karakteristik Pribadi',
};
/**
 * The SKORIN score board: the total on the left, and one bar per sub-test with a tick at its pass
 * mark, so the distance to each threshold reads at a glance. Used on the dashboard and the report.
 */
export function ScoreBoard({
  id,
  label,
  total,
  status,
  caption,
  rows,
  actions,
  className = '',
}: {
  id: string;
  /** Small line above the total, e.g. "Ujian terakhir, Latihan Singkat". Names the region. */
  label: ReactNode;
  /** The big number; a dash and the maximum before the first exam. */
  total: ReactNode;
  /** Under the total: pass status, change since last time. */
  status?: ReactNode;
  /** Above the bars, e.g. what the tick means and when the exam was taken. */
  caption?: ReactNode;
  rows: BoardRow[];
  actions?: ReactNode;
  className?: string;
}) {
  return (
    // Phones: no card around it, the board sits on the page like the rest of the dashboard.
    <section
      className={`card grid p-0 max-md:rounded-none max-md:border-0 max-md:bg-transparent max-md:shadow-none md:grid-cols-[minmax(240px,300px)_1fr] dark:max-md:bg-transparent ${className}`}
      aria-labelledby={id}
    >
      <div className="flex flex-col pb-2 md:border-r md:border-slate-200 md:p-6 md:dark:border-slate-800">
        <h2 id={id} className="text-sm font-medium text-slate-600 dark:text-slate-400">
          {label}
        </h2>
        <div className="mt-2">{total}</div>
        {status && <div className="mt-3 text-sm">{status}</div>}
        {actions && <div className="mt-auto flex flex-wrap gap-2 pt-5 max-md:hidden">{actions}</div>}
      </div>
      <div className="pt-2 pb-3 md:px-7 md:pt-6">
        {caption && <div className="mb-3 flex flex-wrap justify-between gap-x-4 text-[13px] text-slate-600 max-md:hidden dark:text-slate-400">{caption}</div>}
        <ul className="rows">
          {rows.map((r) => (
            <BoardBar key={r.subtest} row={r} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function BoardBar({ row }: { row: BoardRow }) {
  const { subtest, max, score, passing } = row;
  const pct = (v: number) => `${Math.max(0, Math.min(100, max ? (v / max) * 100 : 0))}%`;
  const name = SUBTEST_NAME[subtest] ?? specOf(subtest).name;
  const spoken =
    score === undefined
      ? `${subtest}: ambang batas ${passing ?? '-'} dari ${max}`
      : `${subtest}: ${score} dari ${max}${passing !== undefined ? `, ambang batas ${passing}, ${score >= passing ? 'lulus' : 'belum lulus'}` : ''}`;
  return (
    <li className="grid grid-cols-[3.25rem_1fr_auto] items-center gap-x-4 gap-y-1 py-3.5 pb-6 sm:grid-cols-[10rem_1fr_auto] sm:gap-x-6">
      <span className="sr-only">{spoken}</span>
      <div aria-hidden className="leading-tight">
        <span className={`st block text-[15px] ${subtestClass(subtest)}`}>{subtest}</span>
        {name !== subtest && <span className="block text-[13px] text-slate-600 max-sm:hidden dark:text-slate-400">{name}</span>}
      </div>
      <div aria-hidden className="relative h-3 rounded-full bg-slate-100 dark:bg-slate-800">
        {score !== undefined && <div className={`absolute inset-y-0 left-0 rounded-full ${subtestBar(subtest)}`} style={{ width: pct(score) }} />}
        {passing !== undefined && (
          <div className="absolute -top-1.5 -bottom-1.5 border-l-2 border-navy dark:border-slate-100" style={{ left: pct(passing) }}>
            <span className="absolute top-6 left-0 -translate-x-1/2 text-[11px] font-semibold whitespace-nowrap text-slate-600 dark:text-slate-400">
              <span className="max-sm:hidden">ambang </span>
              {passing}
              {score === undefined && <span className="max-sm:hidden"> dari {max}</span>}
            </span>
          </div>
        )}
      </div>
      <div aria-hidden className={`text-right text-2xl font-extrabold tracking-tight tabular-nums ${score === undefined ? 'text-slate-300 dark:text-slate-600' : ''}`}>
        {score ?? 0}
        {score !== undefined && <span className="text-[13px] font-semibold text-slate-500 dark:text-slate-400">/{max}</span>}
      </div>
      {row.detail && <div className="col-start-2 col-end-4 mt-4 text-xs text-slate-600 dark:text-slate-400">{row.detail}</div>}
    </li>
  );
}

/** The big total: "129/150". */
export function BigScore({ value, max, muted }: { value: ReactNode; max: ReactNode; muted?: boolean }) {
  return (
    <div className={`text-[4.5rem] leading-[0.95] font-extrabold tracking-[-0.045em] tabular-nums md:text-[5.5rem] ${muted ? 'text-slate-300 dark:text-slate-600' : ''}`}>
      {value}
      <span className="ml-1.5 text-[1.375rem] font-semibold tracking-normal text-slate-500 dark:text-slate-400">{max}</span>
    </div>
  );
}
