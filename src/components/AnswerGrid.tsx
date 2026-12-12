import type { OptionLabel, Question } from '../domain/types';
import { gridState, scoreQuestion, type GridState } from '../domain/scoring';
import { isGraded } from '../domain/examPackage';
import { subtestClass } from './subtest';

const STATE_CLASS: Record<GridState, string> = {
  benar: 'border-green-600 bg-green-600 text-white dark:border-green-500 dark:bg-green-600',
  salah: 'border-red-600 bg-red-600 text-white dark:border-red-500 dark:bg-red-600',
  sebagian: 'border-amber-400 bg-amber-300 text-navy dark:border-amber-500 dark:bg-amber-400',
  kosong: 'border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
};

const STATE_WORD: Record<GridState, string> = { benar: 'benar', salah: 'salah', sebagian: 'bukan skor penuh', kosong: 'kosong' };

/**
 * Every question of an attempt by number, grouped by sub-test like the exam's own grid and coloured by
 * the result, so the explanation of any one number is a tap away.
 */
export function AnswerGrid({
  questions,
  answers,
  flagged,
  current,
  onPick,
}: {
  questions: Question[];
  answers: Record<string, OptionLabel>;
  flagged: string[];
  /** The number whose explanation is open, if any. */
  current?: number;
  onPick: (index: number) => void;
}) {
  // Runs of the same sub-test, in exam order: TWK 1–30, TIU 31–65, TKP 66–110.
  const groups: { subtest: string; from: number; to: number }[] = [];
  questions.forEach((x, i) => {
    const g = groups[groups.length - 1];
    if (g && g.subtest === x.subtest) g.to = i;
    else groups.push({ subtest: x.subtest, from: i, to: i });
  });
  const graded = questions.some((q) => isGraded(q.subtest));

  return (
    <div className="card space-y-3">
      <p className="muted text-xs">Ketuk nomor soal untuk membuka pembahasannya.</p>
      {groups.map((g) => (
        <div key={g.from}>
          <div className="mb-1.5 flex items-baseline justify-between text-xs">
            <span className={`st ${subtestClass(g.subtest)}`}>{g.subtest}</span>
            <span className="text-slate-600 tabular-nums dark:text-slate-400">
              {g.from + 1}–{g.to + 1}
            </span>
          </div>
          {/* The same sizes as the exam's grid: 44px buttons on phones, big enough to tap. */}
          <div className="grid grid-cols-6 gap-1 sm:grid-cols-10 sm:gap-1.5">
            {questions.slice(g.from, g.to + 1).map((q, k) => {
              const i = g.from + k;
              const ans = answers[q.id];
              const state = gridState(q, ans);
              const fl = flagged.includes(q.id);
              const score = isGraded(q.subtest) && ans ? `, skor ${scoreQuestion(q, ans)}` : '';
              return (
                <button
                  key={q.id}
                  onClick={() => onPick(i)}
                  className={`relative h-11 rounded-md border text-xs font-bold tabular-nums sm:h-10 ${STATE_CLASS[state]} ${
                    i === current ? 'ring-2 ring-brand-600 ring-offset-1 ring-offset-canvas dark:ring-brand-300 dark:ring-offset-slate-950' : ''
                  }`}
                  aria-label={`Pembahasan soal ${i + 1}, ${STATE_WORD[state]}${score}${fl ? ', ditandai ragu-ragu' : ''}`}
                  aria-current={i === current ? 'true' : undefined}
                >
                  {i + 1}
                  {fl && <span aria-hidden className="absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-kuning ring-1 ring-navy/40" />}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400" aria-hidden>
        <Legend cls={STATE_CLASS.benar}>{graded ? 'Benar / skor penuh' : 'Benar'}</Legend>
        <Legend cls={STATE_CLASS.salah}>Salah</Legend>
        {graded && <Legend cls={STATE_CLASS.sebagian}>Bukan skor penuh</Legend>}
        <Legend cls={STATE_CLASS.kosong}>Kosong</Legend>
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-kuning ring-1 ring-navy/40" /> Ragu-ragu
        </span>
      </div>
    </div>
  );
}

function Legend({ cls, children }: { cls: string; children: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className={`h-3 w-3 rounded-sm border ${cls}`} /> {children}
    </span>
  );
}
