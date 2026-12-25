import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../db';
import { exportBackup, importBackup } from '../db/backup';
import { asView, mergeViews, viewAt } from '../domain/videoViews';
import { recordView } from '../engine/videoViews';
import { fromWire, toWire } from '../sync/supabaseRemote';

const V = 'tiu-deret-angka';

describe('how far a video was watched', () => {
  it('counts as finished once only the closing seconds are left', () => {
    expect(viewAt(V, 58.7, 110, 1)).toEqual({ videoId: V, farSec: 58 });
    expect(viewAt(V, 104.9, 110, 1).finishedAt).toBeUndefined();
    expect(viewAt(V, 105, 110, 1)).toEqual({ videoId: V, farSec: 105, finishedAt: 1 });
    expect(viewAt(V, 110.4, 110, 1).farSec).toBe(110);
  });

  it('merges to the farthest second and the first finish, whichever side has them', () => {
    const a = { videoId: V, farSec: 110, finishedAt: 20 },
      b = { videoId: V, farSec: 40 },
      c = { videoId: V, farSec: 108, finishedAt: 10 };
    expect(mergeViews(a, b)).toEqual(a);
    expect(mergeViews(b, a)).toEqual(a);
    expect(mergeViews(a, c)).toEqual({ videoId: V, farSec: 110, finishedAt: 10 });
    expect(mergeViews(b, b)).toEqual(b);
  });

  it('takes only well-formed records from outside', () => {
    expect(asView({ videoId: V, farSec: 3, extra: 1 })).toEqual({ videoId: V, farSec: 3 });
    for (const x of [null, 'x', {}, { videoId: '', farSec: 1 }, { videoId: V, farSec: '9' }]) expect(asView(x)).toBeUndefined();
  });

  it('travels to the account as a meta row, the one kind its table takes without a migration, and back', () => {
    const row = { kind: 'videoViews' as const, id: V, data: { videoId: V, farSec: 3 }, deleted: false };
    expect(toWire(row)).toEqual({ ...row, kind: 'meta', id: `videoViews:${V}` });
    expect(fromWire(toWire(row))).toEqual(row);
    const settings = { kind: 'meta' as const, id: 'settings' };
    expect(toWire(settings)).toBe(settings);
    expect(fromWire(settings)).toBe(settings);
  });
});

describe('videoViews in the browser database', () => {
  beforeEach(async () => {
    await db.open();
    await db.videoViews.clear();
  });

  it('is added to a database from before it, whose data stays', async () => {
    db.close();
    await Dexie.delete(db.name);
    const old = new Dexie(db.name);
    old.version(4).stores({
      questions: 'id, subtest, topic, difficulty, hash, starred, originSetId, createdAt',
      sets: 'id, updatedAt, status',
      attempts: 'id, setId, startedAt, finishedAt',
      keys: 'id, provider',
      meta: 'key',
      requests: '++id, keyId, at, [keyId+at]',
      reviews: 'questionId, due, lastReviewedAt',
      cards: 'cardId, due, lastReviewedAt',
    });
    await old.table('sets').put({ id: 's', name: 'Set lama' });
    await old.table('cards').put({ cardId: 'uud-1-1', due: 1 });
    old.close();

    await db.open();
    expect(db.verno).toBe(5);
    expect(await db.sets.get('s')).toMatchObject({ name: 'Set lama' });
    expect(await db.cards.count()).toBe(1);
    await recordView(V, 12, 110);
    expect(await db.videoViews.get(V)).toEqual({ videoId: V, farSec: 12 });
  });

  it('keeps the farthest point: watching the start again undoes nothing', async () => {
    await recordView(V, 110, 110, 5);
    await recordView(V, 20, 110, 9);
    expect(await db.videoViews.get(V)).toEqual({ videoId: V, farSec: 110, finishedAt: 5 });
  });

  it('goes into backups, and coming back is merged with what is here', async () => {
    await recordView(V, 110, 110, 5);
    await recordView('twk-integritas', 30, 110);
    const file = new File([await exportBackup()], 'b.json');
    await db.videoViews.clear();
    await recordView('twk-integritas', 60, 110);
    await importBackup(file);
    expect(await db.videoViews.get(V)).toEqual({ videoId: V, farSec: 110, finishedAt: 5 });
    expect(await db.videoViews.get('twk-integritas')).toEqual({ videoId: 'twk-integritas', farSec: 60 });
  });
});
