import { describe, expect, it } from 'vitest';
import { mistakeOrigins } from '../domain/origins';
import type { Attempt, OptionLabel, Question } from '../domain/types';

function mkQ(id: string): Question {
  return {
    id,
    subtest: 'TIU',
    topic: 'Aritmetika',
    difficulty: 'sedang',
    stem: id,
    options: (['A', 'B', 'C', 'D', 'E'] as OptionLabel[]).map((label) => ({ label, text: label, score: label === 'A' ? 5 : 0 })),
    answer: 'A',
    explanation: '',
    flags: [],
    locked: false,
    starred: false,
    hash: id,
    source: 'ai',
    createdAt: 0,
    updatedAt: 0,
  };
}

function mkAttempt(id: string, finishedAt: number | undefined, answers: Record<string, OptionLabel>, o: Partial<Attempt> = {}): Attempt {
  return {
    id,
    setId: 's',
    setName: `Set ${id}`,
    questionIds: ['q1', 'q2', 'q3', 'q4'],
    startedAt: 0,
    endsAt: 1,
    finishedAt,
    answers,
    flagged: [],
    timeSpent: {},
    currentIndex: 0,
    passing: {},
    ...(finishedAt !== undefined && { result: { perSubtest: [], topics: [], total: 0, maxTotal: 0 } as unknown as Attempt['result'] }),
    ...o,
  };
}

const qs = new Map(['q1', 'q2', 'q3', 'q4'].map((id) => [id, mkQ(id)]));

describe('where a notebook question went wrong', () => {
  it('gives the number in the most recent finished attempt with that mistake', () => {
    const older = mkAttempt('a1', 100, { q1: 'B', q2: 'A', q3: 'A' });
    const newer = mkAttempt('a2', 200, { q1: 'C', q2: 'A', q3: 'A', q4: 'A' }, { questionIds: ['q4', 'q3', 'q2', 'q1'], mode: 'practice' });
    const unfinished = mkAttempt('a3', undefined, { q1: 'B' });
    const o = mistakeOrigins(qs, [older, newer, unfinished]);
    expect(o.get('q1')).toMatchObject({ attemptId: 'a2', setName: 'Set a2', mode: 'practice', number: 4, state: 'salah', others: 1 });
    // Right in the newer attempt: the older mistake still says where it came from.
    expect(o.get('q4')).toMatchObject({ attemptId: 'a1', number: 4, state: 'kosong', others: 0 });
    expect(o.has('q2')).toBe(false);
  });

  it('counts a right answer marked unsure, and skips questions that are not in the notebook', () => {
    const a = mkAttempt('a1', 100, { q1: 'A', q2: 'A', q3: 'A', q4: 'A' }, { flagged: ['q2'] });
    const o = mistakeOrigins(new Map([['q2', qs.get('q2')!]]), [a]);
    expect(o.get('q2')).toMatchObject({ number: 2, state: 'ragu', mode: 'exam' });
    expect(o.size).toBe(1);
  });
});
