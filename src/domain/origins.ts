import { isCorrect } from './scoring';
import { attemptMode } from './practice';
import type { Attempt, AttemptMode, Question } from './types';

/** Where a notebook question last went wrong: its number in that exam or practice. */
export interface MistakeOrigin {
  attemptId: string;
  setName: string;
  mode: AttemptMode;
  /** 1-based, as the attempt showed it. */
  number: number;
  finishedAt: number;
  state: 'salah' | 'kosong' | 'ragu';
  /** Earlier finished attempts in which the same question was also wrong, empty or unsure. */
  others: number;
}

/**
 * For each question, its most recent mistake among finished attempts. Read from the attempts themselves,
 * so entries added before the notebook recorded where they came from are labelled too.
 */
export function mistakeOrigins(questions: Map<string, Question>, attempts: Attempt[]): Map<string, MistakeOrigin> {
  const out = new Map<string, MistakeOrigin>();
  const finished = attempts.filter((a) => a.result && a.finishedAt).sort((x, y) => y.finishedAt! - x.finishedAt!);
  for (const a of finished) {
    const unsure = new Set(a.flagged);
    a.questionIds.forEach((id, i) => {
      const q = questions.get(id);
      if (!q) return;
      const answer = a.answers[id];
      const wrong = !isCorrect(q, answer);
      if (!wrong && !unsure.has(id)) return;
      const seen = out.get(id);
      if (seen) {
        seen.others++;
        return;
      }
      out.set(id, {
        attemptId: a.id,
        setName: a.setName,
        mode: attemptMode(a),
        number: i + 1,
        finishedAt: a.finishedAt!,
        state: !answer ? 'kosong' : wrong ? 'salah' : 'ragu',
        others: 0,
      });
    });
  }
  return out;
}
