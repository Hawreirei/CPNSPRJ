import Dexie, { type Table, type Transaction } from 'dexie';
import { db } from '../db';
import type { Settings } from '../domain/types';
import { asView, mergeViews, sameView } from '../domain/videoViews';
import { newerVersion } from '../domain/whatsNew';
import { REVIEW_DAYS_KEY } from '../engine/review';
import { logDay } from '../engine/streak';

/*
 * Keeps the learner's data in their account (SaaS mode), so it is there when they sign in on another
 * device. The browser database stays the working copy, offline included; this module copies every
 * change to the account and brings in changes made elsewhere.
 *
 * - Changes are noticed with Dexie hooks, once their transaction has committed, and kept in a list
 *   (in localStorage, so a change made just before the tab closes is still sent next time).
 * - Sending reads each changed record as it is now: present means upsert, missing means a deletion,
 *   which is sent as a tombstone so other devices delete it too.
 * - Receiving asks for rows with a sequence number above the last one seen. A record changed here and
 *   not sent yet is left alone (it is sent next and wins); otherwise the account's copy wins.
 *   How far a video was watched (videoViews) is merged instead, so no device undoes another's progress.
 * - The first time an account syncs in a browser, the account's data wins for every record it has,
 *   and records only this browser has are sent.
 *
 * API keys, the request log, the error log and backup bookkeeping are not synced.
 */

export type Kind = 'sets' | 'questions' | 'attempts' | 'reviews' | 'cards' | 'videoViews' | 'meta';

export interface RemoteRow {
  kind: Kind;
  id: string;
  data: unknown;
  deleted: boolean;
  seq: number;
}

export interface PushRow {
  kind: Kind;
  id: string;
  data: unknown;
  deleted: boolean;
}

/** The account's copy of the data (Supabase in the app, a fake in the tests). */
export interface Remote {
  /** Rows changed after `after`, oldest first. */
  pull(after: number, limit: number): Promise<RemoteRow[]>;
  /** Store rows; returns the sequence number the account gave each. */
  push(rows: PushRow[]): Promise<{ kind: Kind; id: string; seq: number }[]>;
}

/** The account cannot keep data (its table is missing on the server). The app then works from this browser only. */
export class SyncUnavailableError extends Error {}

/** Meta rows that belong to the learner rather than to this browser. */
export const SYNCED_META = new Set(['settings', REVIEW_DAYS_KEY, 'importedBundles']);
const CURSOR_KEY = 'syncCursor';
const INIT_KEY = 'syncInit';

const PAGE = 500;
/** Rows per request, and their size: well under the server's request limit. */
const PUSH_ROWS = 200;
const PUSH_BYTES = 1_500_000;
/** A record larger than this is not accepted by the account (see the migration) and is kept only here. */
const MAX_ROW_BYTES = 1_900_000;
const DEBOUNCE_MS = 3_000;
const MAX_WAIT_MS = 30_000;
const PULL_EVERY_MS = 60_000;
const RETRY_MS = 30_000;

const tables = (): Record<Exclude<Kind, 'meta'>, Table<unknown, string>> => ({
  sets: db.sets as unknown as Table<unknown, string>,
  questions: db.questions as unknown as Table<unknown, string>,
  attempts: db.attempts as unknown as Table<unknown, string>,
  reviews: db.reviews as unknown as Table<unknown, string>,
  cards: db.cards as unknown as Table<unknown, string>,
  videoViews: db.videoViews as unknown as Table<unknown, string>,
});
const KINDS: Kind[] = ['sets', 'questions', 'attempts', 'reviews', 'cards', 'videoViews', 'meta'];

const SEP = '\u0001';
const keyOf = (kind: Kind, id: string) => `${kind}${SEP}${id}`;
const splitKey = (key: string): [Kind, string] => {
  const i = key.indexOf(SEP);
  return [key.slice(0, i) as Kind, key.slice(i + 1)];
};

// ---------------------------------------------------------------------------------------------
// Status, for the account page.

export interface SyncStatus {
  state: 'off' | 'syncing' | 'synced' | 'offline' | 'error';
  /** Changes not yet in the account. */
  pending: number;
  lastSyncAt?: number;
  error?: string;
}

let status: SyncStatus = { state: 'off', pending: 0 };
const listeners = new Set<() => void>();

function setStatus(patch: Partial<SyncStatus>) {
  status = { ...status, ...patch, pending: dirty.size };
  for (const l of listeners) l();
}

export const getSyncStatus = () => status;
export function subscribeSyncStatus(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// ---------------------------------------------------------------------------------------------
// Changes waiting to be sent.

/** Changed record → a version number, so a record changed again while being sent stays in the list. */
const dirty = new Map<string, number>();
let version = 0;
let dirtyStorageKey: string | null = null;

function saveDirty() {
  if (!dirtyStorageKey) return;
  try {
    if (dirty.size) localStorage.setItem(dirtyStorageKey, JSON.stringify([...dirty.keys()]));
    else localStorage.removeItem(dirtyStorageKey);
  } catch {
    /* storage full or blocked: the list still lives in memory until sent */
  }
}

function loadDirty() {
  if (!dirtyStorageKey) return;
  try {
    const keys = JSON.parse(localStorage.getItem(dirtyStorageKey) ?? '[]') as unknown;
    if (Array.isArray(keys)) for (const k of keys) if (typeof k === 'string') dirty.set(k, ++version);
  } catch {
    /* unreadable: nothing to resend */
  }
}

function markDirty(keys: Iterable<string>) {
  let any = false;
  for (const k of keys) {
    dirty.set(k, ++version);
    any = true;
  }
  if (!any) return;
  saveDirty();
  setStatus({});
  schedulePush();
}

const FROM_CLOUD = Symbol('fromCloud');
const PENDING = Symbol('pendingSync');
type Tagged = Transaction & { [FROM_CLOUD]?: boolean; [PENDING]?: Set<string> };

const rootOf = (t: Transaction): Tagged => {
  let r = t;
  while (r.parent) r = r.parent;
  return r as Tagged;
};

/** Note a change; it counts once its transaction has committed. Changes written by sync itself are not sent back. */
function noted(kind: Kind, id: unknown, trans: Transaction | undefined) {
  if (typeof id !== 'string' || !id) return;
  if (kind === 'meta' && !SYNCED_META.has(id)) return;
  if (!trans) {
    markDirty([keyOf(kind, id)]);
    return;
  }
  const root = rootOf(trans);
  if (root[FROM_CLOUD]) return;
  let pending = root[PENDING];
  if (!pending) {
    const set = (root[PENDING] = new Set<string>());
    pending = set;
    root.on('complete', () => markDirty(set));
  }
  pending.add(keyOf(kind, id));
}

let hooked = false;

/**
 * Start noting changes for this account. Call once at startup, before anything writes, so a change
 * made before the account is confirmed (an interrupted generation being recovered, say) is sent too.
 */
export function trackChanges(user: string) {
  const key = `skorin.syncPending:${user}`;
  if (dirtyStorageKey === key) return;
  dirtyStorageKey = key;
  loadDirty();
  if (hooked) return;
  hooked = true;
  const t = tables();
  for (const kind of Object.keys(t) as Exclude<Kind, 'meta'>[]) {
    const table = t[kind];
    const keyPath = table.schema.primKey.keyPath as string;
    table.hook('creating', (primKey, obj, trans) => void noted(kind, primKey ?? (obj as Record<string, unknown>)[keyPath], trans));
    table.hook('updating', (_mods, primKey, _obj, trans) => void noted(kind, primKey, trans));
    table.hook('deleting', (primKey, _obj, trans) => void noted(kind, primKey, trans));
  }
  db.meta.hook('creating', (primKey, obj, trans) => void noted('meta', primKey ?? obj.key, trans));
  db.meta.hook('updating', (_mods, primKey, _obj, trans) => void noted('meta', primKey, trans));
  db.meta.hook('deleting', (primKey, _obj, trans) => void noted('meta', primKey, trans));
}

// ---------------------------------------------------------------------------------------------
// Receiving.

/** Sequence number the account gave each record this browser sent, so its echo is not written again. */
const sentSeq = new Map<string, number>();

const asDays = (v: unknown): string[] => (Array.isArray(v) ? v.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) : []);
const asIds = (v: unknown): string[] => (Array.isArray(v) ? v.filter((d): d is string => typeof d === 'string') : []);
const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/** Write rows from the account into this browser. Returns keys to send back (merged records that gained something here). */
async function applyRows(rows: RemoteRow[], initial: boolean, cursor: number): Promise<string[]> {
  const t = tables();
  const sendBack: string[] = [];
  await db.transaction('rw', [...Object.values(t), db.meta], async () => {
    const trans = Dexie.currentTransaction;
    if (trans) rootOf(trans)[FROM_CLOUD] = true;
    // Before the rest: merged even where a change here waits to be sent, which then sends the merged record.
    for (const r of rows) {
      if (r.kind !== 'videoViews' || r.deleted || sentSeq.get(keyOf(r.kind, r.id)) === r.seq) continue;
      const theirs = asView(r.data);
      if (!theirs) continue;
      const local = await db.videoViews.get(theirs.videoId);
      const merged = local ? mergeViews(local, theirs) : theirs;
      if (!local || !sameView(local, merged)) await db.videoViews.put(merged);
      if (!sameView(theirs, merged)) sendBack.push(keyOf(r.kind, r.id));
    }
    for (const kind of KINDS) {
      if (kind === 'videoViews') continue;
      const mine = rows.filter((r) => r.kind === kind && (initial || !dirty.has(keyOf(kind, r.id))) && sentSeq.get(keyOf(kind, r.id)) !== r.seq);
      if (!mine.length) continue;
      if (kind !== 'meta') {
        const puts = mine.filter((r) => !r.deleted && r.data && typeof r.data === 'object');
        const dels = mine.filter((r) => r.deleted).map((r) => r.id);
        if (puts.length) await t[kind].bulkPut(puts.map((r) => r.data));
        if (dels.length) await t[kind].bulkDelete(dels);
        continue;
      }
      for (const r of mine) {
        if (!SYNCED_META.has(r.id)) continue;
        if (r.deleted) {
          await db.meta.delete(r.id);
          continue;
        }
        const local = (await db.meta.get(r.id))?.value;
        let value: unknown = r.data;
        if (r.id === 'settings' && value && typeof value === 'object') {
          // The newer "Apa yang baru" version seen wins, so news already closed here does not come back.
          const seen = newerVersion((local as Partial<Settings> | undefined)?.lastSeenVersion, (value as Partial<Settings>).lastSeenVersion);
          if (seen) value = { ...value, lastSeenVersion: seen };
        } else if (r.id === REVIEW_DAYS_KEY) {
          // Days reviewed on either device all count for the streak.
          const theirs = asDays(value);
          value = asDays(local).reduce(logDay, theirs);
          if (!sameList(value as string[], theirs)) sendBack.push(keyOf('meta', r.id));
        } else if (r.id === 'importedBundles') {
          const theirs = asIds(value);
          value = [...new Set([...theirs, ...asIds(local)])];
          if (!sameList(value as string[], theirs)) sendBack.push(keyOf('meta', r.id));
        }
        await db.meta.put({ key: r.id, value });
      }
    }
    await db.meta.put({ key: CURSOR_KEY, value: cursor });
  });
  return sendBack;
}

async function allLocalKeys(): Promise<string[]> {
  const t = tables();
  const out: string[] = [];
  for (const kind of Object.keys(t) as Exclude<Kind, 'meta'>[]) {
    for (const id of await t[kind].toCollection().primaryKeys()) if (typeof id === 'string') out.push(keyOf(kind, id));
  }
  for (const id of SYNCED_META) if (await db.meta.get(id)) out.push(keyOf('meta', id));
  return out;
}

async function pull(remote: Remote): Promise<void> {
  const initial = !(await db.meta.get(INIT_KEY));
  let cursor = initial ? 0 : (((await db.meta.get(CURSOR_KEY))?.value as number | undefined) ?? 0);
  // First sync of this account in this browser: the account's copy wins, so what was waiting to be
  // sent (perhaps from data since deleted here) is dropped; records only this browser has are sent below.
  if (initial) {
    dirty.clear();
    saveDirty();
  }
  const seen = new Set<string>();
  const sendBack: string[] = [];
  for (;;) {
    const rows = await remote.pull(cursor, PAGE);
    if (!rows.length) break;
    cursor = rows[rows.length - 1].seq;
    sendBack.push(...(await applyRows(rows, initial, cursor)));
    if (initial) for (const r of rows) seen.add(keyOf(r.kind, r.id));
    if (rows.length < PAGE) break;
  }
  if (initial) {
    sendBack.push(...(await allLocalKeys()).filter((k) => !seen.has(k)));
    await db.meta.put({ key: INIT_KEY, value: Date.now() });
  }
  markDirty(sendBack);
}

// ---------------------------------------------------------------------------------------------
// Sending.

async function readRows(keys: string[]): Promise<PushRow[]> {
  const t = tables();
  const byKind = new Map<Kind, string[]>();
  for (const k of keys) {
    const [kind, id] = splitKey(k);
    byKind.set(kind, [...(byKind.get(kind) ?? []), id]);
  }
  const rows: PushRow[] = [];
  for (const [kind, ids] of byKind) {
    if (kind === 'meta') {
      const recs = await db.meta.bulkGet(ids);
      ids.forEach((id, i) => rows.push(recs[i] ? { kind, id, data: recs[i]!.value ?? null, deleted: false } : { kind, id, data: null, deleted: true }));
    } else if (t[kind]) {
      const recs = await t[kind].bulkGet(ids);
      ids.forEach((id, i) => rows.push(recs[i] ? { kind, id, data: recs[i], deleted: false } : { kind, id, data: null, deleted: true }));
    }
  }
  return rows;
}

async function push(remote: Remote): Promise<void> {
  while (dirty.size) {
    const snapshot = [...dirty.entries()].slice(0, 2000);
    const rows = await readRows(snapshot.map(([k]) => k));
    const versions = new Map(snapshot);
    const done = (key: string) => {
      if (dirty.get(key) === versions.get(key)) dirty.delete(key);
    };
    let chunk: PushRow[] = [];
    let bytes = 0;
    const send = async () => {
      if (!chunk.length) return;
      const result = await remote.push(chunk);
      for (const r of result) sentSeq.set(keyOf(r.kind, r.id), r.seq);
      for (const r of chunk) done(keyOf(r.kind, r.id));
      saveDirty();
      setStatus({});
      chunk = [];
      bytes = 0;
    };
    for (const row of rows) {
      const size = JSON.stringify(row.data ?? null).length;
      if (size > MAX_ROW_BYTES) {
        // Too large for the account; it stays in this browser (and in file backups).
        console.warn(`Data ${row.kind}/${row.id} terlalu besar untuk disimpan di akun.`);
        done(keyOf(row.kind, row.id));
        continue;
      }
      if (chunk.length && (chunk.length >= PUSH_ROWS || bytes + size > PUSH_BYTES)) await send();
      chunk.push(row);
      bytes += size;
    }
    await send();
    saveDirty();
  }
}

// ---------------------------------------------------------------------------------------------
// Running.

let remote: Remote | null = null;
let queue: Promise<void> = Promise.resolve();
let pulledOnce = false;
let pulledResolve: (() => void) | null = null;
let pulled: Promise<void> = new Promise((r) => (pulledResolve = r));
let pushTimer: ReturnType<typeof setTimeout> | undefined;
let pushSince: number | undefined;
let retryTimer: ReturnType<typeof setTimeout> | undefined;
let interval: ReturnType<typeof setInterval> | undefined;
let detach: (() => void) | null = null;

const offline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

/** Run one step at a time: a pull never interleaves with a push. */
function exclusive(step: () => Promise<void>): Promise<void> {
  const run = queue.then(step);
  queue = run.catch(() => undefined);
  return run;
}

function failed(e: unknown) {
  if (e instanceof SyncUnavailableError) {
    // Nothing to wait for: ready-made sets may be added, and nothing is retried until the next page load.
    console.warn('Penyimpanan data di akun belum tersedia:', e.message);
    stopSync();
    pulledResolve?.();
    return;
  }
  const message = e instanceof Error ? e.message : String(e);
  setStatus(offline() ? { state: 'offline', error: undefined } : { state: 'error', error: message });
  clearTimeout(retryTimer);
  retryTimer = setTimeout(() => void syncNow().catch(() => undefined), RETRY_MS);
}

/** Bring in changes from the account, then send this browser's. */
export function syncNow(): Promise<void> {
  const r = remote;
  if (!r) return Promise.resolve();
  return exclusive(async () => {
    if (remote !== r) return;
    setStatus({ state: 'syncing', error: undefined });
    try {
      await pull(r);
      if (!pulledOnce) {
        pulledOnce = true;
        pulledResolve?.();
      }
      await push(r);
      setStatus({ state: 'synced', lastSyncAt: Date.now() });
    } catch (e) {
      failed(e);
      throw e;
    }
  });
}

function pushSoon(r: Remote): Promise<void> {
  return exclusive(async () => {
    if (remote !== r || !pulledOnce) return;
    setStatus({ state: 'syncing', error: undefined });
    try {
      await push(r);
      setStatus({ state: 'synced', lastSyncAt: Date.now() });
    } catch (e) {
      failed(e);
    }
  });
}

/** Send soon: waits for a quiet moment, but never longer than half a minute during a long generation. */
function schedulePush() {
  const r = remote;
  // Nothing is sent before this account's data has been read once: a browser whose data was
  // cleared must not send its missing records as deletions.
  if (!r || !pulledOnce) return;
  const now = Date.now();
  pushSince ??= now;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(
    () => {
      pushSince = undefined;
      void pushSoon(r);
    },
    Math.max(0, Math.min(DEBOUNCE_MS, pushSince + MAX_WAIT_MS - now)),
  );
}

/** Send what is waiting right away (the tab is being hidden or closed). */
function flush() {
  const r = remote;
  if (!r || !pulledOnce || !dirty.size) return;
  clearTimeout(pushTimer);
  pushSince = undefined;
  void pushSoon(r);
}

/**
 * Sync with the account from now on: bring in its data, send this browser's changes, and check for
 * changes from other devices every minute and whenever the app comes back to the foreground.
 */
export function startSync(r: Remote): void {
  stopSync();
  remote = r;
  setStatus({ state: 'syncing' });
  void syncNow().catch(() => undefined);
  if (typeof window === 'undefined') return;
  const onVisible = () => {
    if (document.visibilityState === 'hidden') flush();
    else void syncNow().catch(() => undefined);
  };
  const onOnline = () => void syncNow().catch(() => undefined);
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('online', onOnline);
  window.addEventListener('pagehide', flush);
  interval = setInterval(() => {
    if (document.visibilityState !== 'hidden') void syncNow().catch(() => undefined);
  }, PULL_EVERY_MS);
  detach = () => {
    document.removeEventListener('visibilitychange', onVisible);
    window.removeEventListener('online', onOnline);
    window.removeEventListener('pagehide', flush);
  };
}

export function stopSync(): void {
  remote = null;
  clearTimeout(pushTimer);
  clearTimeout(retryTimer);
  clearInterval(interval);
  pushSince = undefined;
  detach?.();
  detach = null;
  setStatus({ state: 'off' });
}

/** Resolves once this account's data has been read from the account in this page (or at once without sync). */
export const whenPulled = (): Promise<void> => (remote || hooked ? pulled : Promise.resolve());

/** For the tests: forget everything kept in memory. */
export function resetSyncForTests() {
  stopSync();
  dirty.clear();
  sentSeq.clear();
  version = 0;
  pulledOnce = false;
  dirtyStorageKey = null;
  pulled = new Promise((r) => (pulledResolve = r));
  queue = Promise.resolve();
  status = { state: 'off', pending: 0 };
}
