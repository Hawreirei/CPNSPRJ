import { db } from '../db';
import { DRILL_SIZE, hasTrik, TEMPO, TEMPO_DETIK } from '../domain/trik';
import type { Attempt } from '../domain/types';
import { startAttempt } from './attempts';
import { startGeneration } from './generator';
import { isProcedural } from './plan';
import { createRemedialSet } from './sets';

/** No question could be had for the drill; `setId` is the set whose page says why. */
export class DrillEmptyError extends Error {
  setId: string;
  constructor(setId: string, topic: string) {
    super(`Belum ada soal ${topic} di Bank Soal, dan soal baru belum bisa dibuat.`);
    this.name = 'DrillEmptyError';
    this.setId = setId;
  }
}

/**
 * Drill Kilat: a practice of DRILL_SIZE questions of one TIU type, each timed against the type's target.
 * Questions come as for "Latihan 10 soal": the bank first, then the app's own generators for the
 * picture, table and data types, and AI only for what is still missing (the usual quota rules).
 * `onWait` is told how many questions must be made first, before the wait starts.
 */
export async function startDrill(topic: string, onWait?: (count: number, ai: boolean) => void): Promise<Attempt> {
  if (!hasTrik('TIU', topic)) throw new Error(`Drill Kilat belum tersedia untuk ${topic}.`);
  const set = await createRemedialSet([{ subtest: 'TIU', topic }], DRILL_SIZE, [], `Drill Kilat ${topic}`);
  if (set.batches.length) {
    onWait?.(
      set.batches.reduce((n, b) => n + b.count, 0),
      set.batches.some((b) => !isProcedural(b)),
    );
    await startGeneration(set.id);
  }
  const ready = await db.sets.get(set.id);
  if (!ready?.questionIds.length) throw new DrillEmptyError(set.id, topic);
  return startAttempt(set.id, {
    mode: 'practice',
    shuffleQuestions: true,
    durationMinutes: 0,
    drill: { topic, targetSeconds: TEMPO_DETIK[TEMPO[topic]] },
  });
}
