import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../db';
import { UNTIMED } from '../domain/practice';
import { isCorrect } from '../domain/scoring';
import { DRILL_SIZE, drillPath, drillSummary } from '../domain/trik';
import type { OptionLabel, Question } from '../domain/types';
import { finishAttempt } from '../engine/attempts';
import { DrillEmptyError, startDrill } from '../engine/drill';

/* Fase 3: Drill Kilat, five questions of one TIU type against its time target. */

let n = 0;
function mkQ(partial: Partial<Question> = {}): Question {
  const id = partial.id ?? `q${++n}`;
  return {
    id,
    subtest: 'TIU',
    topic: 'Silogisme',
    difficulty: 'sedang',
    stem: `Soal ${id}`,
    options: (['A', 'B', 'C', 'D', 'E'] as OptionLabel[]).map((label) => ({ label, text: `Opsi ${label} ${id}`, score: label === 'A' ? 5 : 0 })),
    answer: 'A',
    explanation: 'Jawaban: A.',
    flags: [],
    locked: false,
    starred: false,
    hash: `h-${id}`,
    source: 'ai',
    createdAt: 0,
    updatedAt: 0,
    ...partial,
  };
}

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()));
});

describe('drill summary', () => {
  const qs = [mkQ({ id: 'a' }), mkQ({ id: 'b' }), mkQ({ id: 'c' }), mkQ({ id: 'd' })];
  const a = {
    drill: { topic: 'Silogisme', targetSeconds: 35 },
    answers: { a: 'A', b: 'B', c: 'A' } as Record<string, OptionLabel>,
    timeSpent: { a: 20_000, b: 50_000, c: 32_000, d: 4_000 },
  };

  it('counts right answers, averages the answered ones, and marks each question over the target', () => {
    const d = drillSummary(a, qs, isCorrect)!;
    expect(d).toMatchObject({ topic: 'Silogisme', target: 35, total: 4, correct: 2, inTime: 2 });
    expect(d.avgMs).toBeCloseTo((20_000 + 50_000 + 32_000) / 3);
    expect(d.perQuestion.map((p) => [p.answered, p.correct, p.over])).toEqual([
      [true, true, false],
      [true, false, true],
      [true, true, false],
      [false, false, false],
    ]);
  });

  it('is only for drills', () => {
    expect(drillSummary({ ...a, drill: undefined }, qs, isCorrect)).toBeUndefined();
  });

  it('links to the drill page at a type', () => {
    expect(drillPath('Pekerjaan & Kran')).toBe('/drill?topik=Pekerjaan%20%26%20Kran');
  });
});

describe('starting a drill', () => {
  it('takes the bank first, needs no AI, and runs untimed with the type target', async () => {
    await db.questions.bulkAdd(Array.from({ length: 7 }, () => mkQ()));
    let waited = false;
    const a = await startDrill('Silogisme', () => (waited = true));
    expect(waited).toBe(false);
    expect(a.mode).toBe('practice');
    expect(a.endsAt).toBe(UNTIMED);
    expect(a.drill).toEqual({ topic: 'Silogisme', targetSeconds: 35 });
    expect(a.questionIds).toHaveLength(DRILL_SIZE);
    expect((await db.sets.get(a.setId))?.name).toBe('Drill Kilat Silogisme');
  });

  it('draws picture questions itself when the bank has none', async () => {
    const waits: [number, boolean][] = [];
    const a = await startDrill('Matriks Figural', (count, ai) => waits.push([count, ai]));
    expect(waits).toEqual([[DRILL_SIZE, false]]);
    expect(a.questionIds).toHaveLength(DRILL_SIZE);
    const qs = await db.questions.bulkGet(a.questionIds);
    expect(qs.every((q) => q?.topic === 'Matriks Figural' && q.source === 'procedural')).toBe(true);
    expect(a.drill?.targetSeconds).toBe(70);
  });

  it('says where to look when no question can be had', async () => {
    const e = await startDrill('Penalaran Analitis').catch((x) => x);
    expect(e).toBeInstanceOf(DrillEmptyError);
    expect(await db.sets.get((e as DrillEmptyError).setId)).toBeDefined();
    expect(await db.attempts.count()).toBe(0);
  });

  it('refuses a type the page does not cover', async () => {
    await expect(startDrill('Nasionalisme')).rejects.toThrow('belum tersedia');
  });

  it('sends its mistakes to the notebook when finished, like any practice', async () => {
    await db.questions.bulkAdd(Array.from({ length: 5 }, () => mkQ()));
    const a = await startDrill('Silogisme');
    await db.attempts.update(a.id, { answers: { [a.questionIds[0]]: 'B', [a.questionIds[1]]: 'A' } });
    const done = await finishAttempt(a.id);
    expect(done?.result).toBeDefined();
    expect(done?.drill?.topic).toBe('Silogisme');
    // One wrong and three empty.
    expect(await db.reviews.count()).toBe(4);
  });
});
