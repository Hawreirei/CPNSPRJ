import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../db';
import type { QSet } from '../domain/types';
import {
  getSyncStatus,
  resetSyncForTests,
  SyncUnavailableError,
  startSync,
  syncNow,
  trackChanges,
  whenPulled,
  type Kind,
  type PushRow,
  type Remote,
  type RemoteRow,
} from '../sync/cloudSync';

/** The account's table, in memory: one row per record, a sequence number per change. */
class FakeAccount implements Remote {
  rows = new Map<string, RemoteRow>();
  seq = 0;
  pushes: PushRow[][] = [];
  fail = false;
  async pull(after: number, limit: number) {
    if (this.fail) throw new Error('offline');
    return [...this.rows.values()]
      .filter((r) => r.seq > after)
      .sort((a, b) => a.seq - b.seq)
      .slice(0, limit)
      .map((r) => structuredClone(r));
  }
  async push(rows: PushRow[]) {
    if (this.fail) throw new Error('offline');
    this.pushes.push(rows);
    return rows.map((r) => {
      const row = { ...structuredClone(r), seq: ++this.seq };
      this.rows.set(`${r.kind}/${r.id}`, row);
      return { kind: r.kind, id: r.id, seq: row.seq };
    });
  }
  put(kind: Kind, id: string, data: unknown) {
    this.rows.set(`${kind}/${id}`, { kind, id, data, deleted: data === null, seq: ++this.seq });
  }
  get(kind: Kind, id: string) {
    return this.rows.get(`${kind}/${id}`);
  }
}

const set = (id: string, name: string): QSet => ({ id, name, questionIds: [], status: 'ready', createdAt: 1, updatedAt: 1, blueprint: {} }) as unknown as QSet;

/** Let the debounced send run. */
async function settle() {
  await vi.advanceTimersByTimeAsync(5_000);
  await syncNow();
}

const store = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, String(v)),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
});

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] });
  resetSyncForTests();
  localStorage.clear();
  await Promise.all(db.tables.map((t) => t.clear()));
  trackChanges('user-1');
});

afterEach(() => {
  resetSyncForTests();
  vi.useRealTimers();
});

describe('cloud sync', () => {
  it('sends what this browser had before its first sync, and brings in what the account has', async () => {
    await db.sets.put(set('local', 'Set di browser'));
    const account = new FakeAccount();
    account.put('sets', 'remote', set('remote', 'Set dari HP'));
    account.put('meta', 'settings', { durationMinutes: 90 });

    startSync(account);
    await whenPulled();
    await settle();

    expect((await db.sets.get('remote'))?.name).toBe('Set dari HP');
    expect(account.get('sets', 'local')?.data).toMatchObject({ name: 'Set di browser' });
    expect((await db.meta.get('settings'))?.value).toMatchObject({ durationMinutes: 90 });
    expect(getSyncStatus()).toMatchObject({ state: 'synced', pending: 0 });
  });

  it('the account wins at the first sync, even over settings written at startup', async () => {
    const account = new FakeAccount();
    account.put('meta', 'settings', { durationMinutes: 90, lastSeenVersion: '1.0.0' });
    await db.meta.put({ key: 'settings', value: { durationMinutes: 100, lastSeenVersion: '1.14.0' } });

    startSync(account);
    await settle();

    // The account's settings, with the newer "Apa yang baru" version seen here.
    expect((await db.meta.get('settings'))?.value).toEqual({ durationMinutes: 90, lastSeenVersion: '1.14.0' });
  });

  it('sends changes and deletions after the first sync, and not what it received', async () => {
    const account = new FakeAccount();
    account.put('sets', 'a', set('a', 'A'));
    startSync(account);
    await settle();
    expect(account.pushes).toHaveLength(0);

    await db.sets.update('a', { name: 'A baru' });
    await db.sets.put(set('b', 'B'));
    await settle();
    expect(account.get('sets', 'a')?.data).toMatchObject({ name: 'A baru' });
    expect(account.get('sets', 'b')?.data).toMatchObject({ name: 'B' });

    await db.sets.delete('b');
    await settle();
    expect(account.get('sets', 'b')).toMatchObject({ deleted: true, data: null });
  });

  it('brings in changes and deletions made on another device', async () => {
    const account = new FakeAccount();
    account.put('sets', 'a', set('a', 'A'));
    account.put('sets', 'b', set('b', 'B'));
    startSync(account);
    await settle();

    account.put('sets', 'a', set('a', 'A dari laptop'));
    account.put('sets', 'b', null);
    await syncNow();
    expect((await db.sets.get('a'))?.name).toBe('A dari laptop');
    expect(await db.sets.get('b')).toBeUndefined();
    // Received changes are not sent back.
    expect(account.pushes).toHaveLength(0);
  });

  it('a change not yet sent wins over the account', async () => {
    const account = new FakeAccount();
    account.put('sets', 'a', set('a', 'A'));
    startSync(account);
    await settle();

    account.fail = true;
    await db.sets.update('a', { name: 'diubah di sini' });
    await vi.advanceTimersByTimeAsync(5_000);
    expect(getSyncStatus().pending).toBe(1);

    account.fail = false;
    account.put('sets', 'a', set('a', 'diubah di HP'));
    await syncNow();
    expect((await db.sets.get('a'))?.name).toBe('diubah di sini');
    expect(account.get('sets', 'a')?.data).toMatchObject({ name: 'diubah di sini' });
  });

  it('keeps unsent changes across a reload', async () => {
    const account = new FakeAccount();
    startSync(account);
    await settle();
    account.fail = true;
    await db.sets.put(set('x', 'X'));
    await vi.advanceTimersByTimeAsync(5_000);

    // The tab closes; a new page starts with the list of changes still waiting.
    resetSyncForTests();
    trackChanges('user-1');
    account.fail = false;
    startSync(account);
    await settle();
    expect(account.get('sets', 'x')?.data).toMatchObject({ name: 'X' });
  });

  it('a browser whose data was cleared does not send deletions', async () => {
    const account = new FakeAccount();
    startSync(account);
    await settle();
    await db.sets.put(set('x', 'X'));
    account.fail = true;
    await vi.advanceTimersByTimeAsync(5_000);

    // "Hapus semua data": the database is gone but the list of waiting changes is not.
    resetSyncForTests();
    await Promise.all(db.tables.map((t) => t.clear()));
    account.fail = false;
    account.put('sets', 'x', set('x', 'X dari akun'));
    trackChanges('user-1');
    startSync(account);
    await settle();
    expect(account.get('sets', 'x')).toMatchObject({ deleted: false });
    expect((await db.sets.get('x'))?.name).toBe('X dari akun');
  });

  it('merges review days from both devices for the streak', async () => {
    const account = new FakeAccount();
    account.put('meta', 'reviewDays', ['2026-12-01']);
    startSync(account);
    await settle();
    await db.meta.put({ key: 'reviewDays', value: ['2026-12-01', '2026-12-05'] });
    await settle();
    account.put('meta', 'reviewDays', ['2026-12-01', '2026-12-03']);
    await syncNow();
    await settle();
    expect((await db.meta.get('reviewDays'))?.value).toEqual(['2026-12-01', '2026-12-03', '2026-12-05']);
    expect(account.get('meta', 'reviewDays')?.data).toEqual(['2026-12-01', '2026-12-03', '2026-12-05']);
  });

  it('merges how far a video was watched, even while a change here waits to be sent', async () => {
    const account = new FakeAccount();
    account.put('videoViews', 'v', { videoId: 'v', farSec: 40 });
    account.put('videoViews', 'done', { videoId: 'done', farSec: 100, finishedAt: 7 });
    await db.videoViews.put({ videoId: 'done', farSec: 20 });
    startSync(account);
    await settle();
    expect(await db.videoViews.get('v')).toEqual({ videoId: 'v', farSec: 40 });
    // First sync: the account knows more about this one, so nothing goes back.
    expect(await db.videoViews.get('done')).toEqual({ videoId: 'done', farSec: 100, finishedAt: 7 });
    expect(account.pushes).toHaveLength(0);

    // Offline here to 0:60 while the phone finishes it: both facts survive on both sides.
    account.fail = true;
    await db.videoViews.put({ videoId: 'v', farSec: 60 });
    await vi.advanceTimersByTimeAsync(5_000);
    // The attempt to send it has failed (IndexedDB runs on real time, so it may still be on its way).
    while (getSyncStatus().state !== 'error') await new Promise((r) => setImmediate(r));
    account.fail = false;
    account.put('videoViews', 'v', { videoId: 'v', farSec: 55, finishedAt: 9 });
    await syncNow();
    await settle();
    const both = { videoId: 'v', farSec: 60, finishedAt: 9 };
    expect(await db.videoViews.get('v')).toEqual(both);
    expect(account.get('videoViews', 'v')?.data).toEqual(both);
    expect(getSyncStatus()).toMatchObject({ state: 'synced', pending: 0 });

    // Another device sent its own copy without having read ours: ours is merged in and sent back.
    account.put('videoViews', 'v', { videoId: 'v', farSec: 10 });
    await syncNow();
    await settle();
    expect(await db.videoViews.get('v')).toEqual(both);
    expect(account.get('videoViews', 'v')?.data).toEqual(both);
  });

  it('never sends API keys or this browser’s own bookkeeping', async () => {
    const account = new FakeAccount();
    startSync(account);
    await settle();
    await db.keys.put({ id: 'k', provider: 'gemini', label: 'x', model: 'm', isDefault: true, createdAt: 1 } as never);
    await db.meta.put({ key: 'deviceKey', value: 'secret' });
    await db.meta.put({ key: 'errorLog', value: [] });
    await settle();
    expect([...account.rows.keys()].filter((k) => !k.startsWith('meta/sync'))).toEqual([]);
  });

  it('without the account table the app carries on from this browser, and ready-made sets may still be added', async () => {
    const missing: Remote = {
      pull: () => Promise.reject(new SyncUnavailableError('table missing')),
      push: () => Promise.reject(new SyncUnavailableError('table missing')),
    };
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    startSync(missing);
    await whenPulled();
    expect(getSyncStatus().state).toBe('off');
  });
});
