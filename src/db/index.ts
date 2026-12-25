import Dexie, { type EntityTable } from 'dexie';
import { useLiveQuery } from 'dexie-react-hooks';
import { DEFAULT_SETTINGS } from '../domain/blueprint';
import { setCustomPackages } from '../domain/examPackage';
import { DB_USER, dbNameFor } from './account';
import type { ApiKeyRecord, Attempt, CardState, QSet, Question, RequestLog, ReviewItem, Settings, VideoView } from '../domain/types';

interface MetaRow {
  key: string;
  value: unknown;
}

export class AppDB extends Dexie {
  questions!: EntityTable<Question, 'id'>;
  sets!: EntityTable<QSet, 'id'>;
  attempts!: EntityTable<Attempt, 'id'>;
  keys!: EntityTable<ApiKeyRecord, 'id'>;
  meta!: EntityTable<MetaRow, 'key'>;
  requests!: EntityTable<RequestLog, 'id'>;
  reviews!: EntityTable<ReviewItem, 'questionId'>;
  cards!: EntityTable<CardState, 'cardId'>;
  videoViews!: EntityTable<VideoView, 'videoId'>;

  constructor() {
    // Dexie's query cache served a page it had already shown a stale list: an exam finished
    // elsewhere still read as unfinished on the dashboard until a reload. Every query reads
    // IndexedDB instead; the data here is small enough that this costs nothing visible.
    // With accounts, each one has its own database (db/account.ts).
    super(dbNameFor(DB_USER), { cache: 'disabled' });
    this.version(1).stores({
      questions: 'id, subtest, topic, difficulty, hash, starred, originSetId, createdAt',
      sets: 'id, updatedAt, status',
      attempts: 'id, setId, startedAt, finishedAt',
      keys: 'id, provider',
      meta: 'key',
    });
    // v2: per-key request log for client-side rate limiting.
    this.version(2).stores({ requests: '++id, keyId, at, [keyId+at]' });
    // v3: mistake notebook with spaced-repetition schedule, one row per question.
    this.version(3).stores({ reviews: 'questionId, due, lastReviewedAt' });
    // v4: flashcards being learned (Kartu Hafalan TWK), one row per card.
    this.version(4).stores({ cards: 'cardId, due, lastReviewedAt' });
    // v5: how far each Video Pembahasan was watched, one row per video.
    this.version(5).stores({ videoViews: 'videoId' });
  }
}

export const db = new AppDB();

export async function getSettings(): Promise<Settings> {
  const row = await db.meta.get('settings');
  const saved = { ...((row?.value as Partial<Settings>) ?? {}) };
  // 20 per request was the old default; more per request saves free-tier quota.
  if (saved.questionsPerRequest === 20 && !saved.perRequestV) delete saved.questionsPerRequest;
  const settings: Settings = { ...DEFAULT_SETTINGS, ...saved, perRequestV: 2 };
  // Scoring reads sub-test rules synchronously, so imported packages are registered on every read.
  setCustomPackages(settings.examPackages);
  return settings;
}

/**
 * Merge a change into the stored settings. Read and write share one transaction, so two quick
 * saves cannot overwrite each other; pass a function to build the change from the stored
 * settings rather than from a render's copy that may be out of date.
 */
export async function saveSettings(patch: Partial<Settings> | ((cur: Settings) => Partial<Settings>)): Promise<void> {
  const [change, next] = await db.transaction('rw', db.meta, async () => {
    const cur = await getSettings();
    const change = typeof patch === 'function' ? patch(cur) : patch;
    const next = { ...cur, ...change };
    await db.meta.put({ key: 'settings', value: next });
    return [change, next] as const;
  });
  if ('examPackages' in change) setCustomPackages(next.examPackages);
}

export function useSettings(): Settings {
  return useLiveQuery(getSettings, [], DEFAULT_SETTINGS);
}

/** Questions of a set in the set's order. */
export async function getSetQuestions(set: QSet): Promise<Question[]> {
  const rows = await db.questions.bulkGet(set.questionIds);
  return rows.filter((q): q is Question => !!q);
}

export async function requestPersistence(): Promise<boolean> {
  try {
    if (navigator.storage?.persisted && (await navigator.storage.persisted())) return true;
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
