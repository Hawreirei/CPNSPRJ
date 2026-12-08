import type { ReactNode } from 'react';
import type { AttemptResult, Subtest } from '../domain/types';

/** The sub-test's own colour class (st-twk, st-tiu, st-tkp); other exams' sub-tests stay plain. */
export const subtestClass = (subtest: string) => (subtest === 'TWK' ? 'st-twk' : subtest === 'TIU' ? 'st-tiu' : subtest === 'TKP' ? 'st-tkp' : '');

/** The sub-test's bar fill; other exams' sub-tests use the brand blue. */
export const subtestBar = (subtest: string) => (subtest === 'TWK' ? 'bg-twk' : subtest === 'TIU' ? 'bg-tiu' : subtest === 'TKP' ? 'bg-tkp' : 'bg-brand-500');

export interface BoardRow {
  subtest: Subtest;
  max: number;
  /** Absent before the first exam: the row shows only its pass mark. */
  score?: number;
  passing?: number;
  /** Extra line under the bar, e.g. "8 benar, 10/10 dijawab". */
  detail?: ReactNode;
}

/** Score board rows for a finished exam. */
export const resultRows = (result: AttemptResult, detail?: (s: AttemptResult['perSubtest'][number]) => ReactNode): BoardRow[] =>
  result.perSubtest.map((s) => ({ subtest: s.subtest, max: s.max, score: s.score, passing: s.passing, detail: detail?.(s) }));
