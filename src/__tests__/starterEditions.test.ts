import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../db';
import { DEFAULT_SETTINGS } from '../domain/blueprint';
import { toBundle, toShared, type SharedBundle } from '../domain/share';
import type { Blueprint, OptionLabel, Question } from '../domain/types';

/** The bundles table as the server would answer it: the select of ids and revisions, and one row's data. */
let rows: { id: string; data: SharedBundle }[] = [];
let downloads = 0;
vi.mock('../lib/supabase', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/supabase')>()),
  getSupabase: async () => ({
    from: () => ({
      select: () => ({
        order: async () => ({ data: rows.map((r) => ({ id: r.id, revision: r.data.sets[0]?.exportedAt ?? null })), error: null }),
        eq: (_: string, id: string) => ({ single: async () => (downloads++, { data: rows.find((r) => r.id === id), error: null }) }),
      }),
    }),
  }),
}));
const { editionOf, importStarterBundles } = await import('../auth/starter');

const bp: Blueprint = { sections: [{ subtest: 'TIU', count: 2, topics: ['Aritmetika'], difficulty: 'campuran' }], durationMinutes: 10, passing: DEFAULT_SETTINGS.passing };
const q = (k: number, revised = false): Question => ({
  id: `q${k}`,
  subtest: 'TIU',
  topic: 'Aritmetika',
  difficulty: 'sedang',
  stem: `Berapa 3 + ${k}?`,
  options: (['A', 'B', 'C', 'D', 'E'] as OptionLabel[]).map((label, i) => ({ label, text: String(3 + k + (revised ? 4 - i : i)), score: label === (revised ? 'E' : 'A') ? 5 : 0 })),
  answer: revised ? 'E' : 'A',
  explanation: `3 + ${k} = ${3 + k}. Jawaban: A.`,
  mathExpression: `3 + ${k}`,
  flags: [],
  locked: false,
  starred: false,
  hash: `h${k}`,
  source: 'manual',
  createdAt: 0,
  updatedAt: 0,
});
const bundle = (name: string, ks: number[], at: string, revised: number[] = []): SharedBundle => {
  const b = toBundle('Paket Trial', [
    toShared(
      name,
      bp,
      ks.map((k) => q(k, revised.includes(k))),
    ),
  ]);
  b.sets[0].exportedAt = at;
  return b;
};
const names = async () => (await db.sets.toArray()).map((s) => s.name).sort();

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()));
  downloads = 0;
});

describe('editions of the ready-made sets', () => {
  it('adds a new edition beside the old one, once', async () => {
    rows = [{ id: 'skd-trial-1', data: bundle('Tryout Perdana', [1, 2], 't1') }];
    expect(await importStarterBundles()).toBe(1);
    rows = [{ id: 'skd-trial-1', data: bundle('Tryout Perdana (Edisi 2)', [1, 3], 't2') }];
    expect(await importStarterBundles()).toBe(1);
    expect(await names()).toEqual(['Tryout Perdana', 'Tryout Perdana (Edisi 2)']);
    // The question both editions share is stored once.
    expect(await db.questions.count()).toBe(3);
    expect(await importStarterBundles()).toBe(0);
    expect((await db.meta.get('importedBundles'))?.value).toEqual([editionOf('skd-trial-1', 't1'), editionOf('skd-trial-1', 't2')]);
  });

  it('gives an account from before editions the new one, but no copy of what it already has', async () => {
    rows = [{ id: 'skd-trial-1', data: bundle('Tryout Perdana', [1, 2], 't1') }];
    await importStarterBundles();
    await db.meta.put({ key: 'importedBundles', value: ['skd-trial-1'] });
    // The same questions under a new edition add nothing.
    rows = [{ id: 'skd-trial-1', data: bundle('Tryout Perdana (Edisi 2)', [1, 2], 't1') }];
    expect(await importStarterBundles()).toBe(0);
    rows = [{ id: 'skd-trial-1', data: bundle('Tryout Perdana (Edisi 3)', [1, 4], 't3') }];
    expect(await importStarterBundles()).toBe(1);
    expect(await names()).toEqual(['Tryout Perdana', 'Tryout Perdana (Edisi 3)']);
  });

  it('does not bring back a set the learner deleted', async () => {
    rows = [{ id: 'skd-trial-1', data: bundle('Tryout Perdana', [1, 2], 't1') }];
    await importStarterBundles();
    await db.sets.clear();
    expect(await importStarterBundles()).toBe(0);
    expect(await names()).toEqual([]);
  });

  const optionsOf = async (name: string) => {
    const set = (await db.sets.toArray()).find((x) => x.name === name)!;
    return (await db.questions.bulkGet(set.questionIds)).map((x) => `${x!.answer}:${x!.options.map((o) => o.text).join(',')}`);
  };

  it('takes the revised options of a question whose stem stayed the same', async () => {
    rows = [{ id: 'skd-trial-1', data: bundle('Tryout Perdana', [1, 2], 't1') }];
    await importStarterBundles();
    rows = [{ id: 'skd-trial-1', data: bundle('Tryout Perdana (Edisi 2)', [1, 2], 't2', [2]) }];
    expect(await importStarterBundles()).toBe(1);
    expect(await optionsOf('Tryout Perdana')).toEqual(['A:4,5,6,7,8', 'A:5,6,7,8,9']);
    expect(await optionsOf('Tryout Perdana (Edisi 2)')).toEqual(['A:4,5,6,7,8', 'E:9,8,7,6,5']);
    // Importing the same edition's questions again finds them all.
    expect(await db.questions.count()).toBe(3);
  });

  it('sets right, once, a set that was given the older questions', async () => {
    rows = [{ id: 'skd-trial-1', data: bundle('Tryout Perdana (Edisi 2)', [1, 2], 't2') }];
    await importStarterBundles();
    // As the stem-only match left it: the edition recorded, the set holding the old options.
    rows = [{ id: 'skd-trial-1', data: bundle('Tryout Perdana (Edisi 2)', [1, 2], 't2', [1, 2]) }];
    await db.meta.delete('importedBundlesCheck');
    const before = await db.sets.toArray();
    expect(await importStarterBundles()).toBe(0);
    expect(await optionsOf('Tryout Perdana (Edisi 2)')).toEqual(['E:8,7,6,5,4', 'E:9,8,7,6,5']);
    // Still the same set, with its id.
    expect((await db.sets.toArray()).map((x) => x.id)).toEqual(before.map((x) => x.id));
    const n = downloads;
    expect(await importStarterBundles()).toBe(0);
    expect(downloads).toBe(n);
  });
});
