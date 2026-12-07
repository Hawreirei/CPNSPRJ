import { db } from '../db';
import { parseSharedFile } from '../domain/share';
import { importShared, isAllKnown, refreshFromShared } from '../engine/share';
import { getSupabase } from '../lib/supabase';

/**
 * Bundle editions already added to this browser (and, through sync, to the account), so a set the
 * learner deleted does not come back. An edition is "id@revision"; entries from before editions were
 * tracked are the bare id.
 */
const KEY = 'importedBundles';
/**
 * Raised when sets imported before must be looked at again. 2: sets of Tryout Perdana Edisi 2 were
 * given the older questions with the same stems (the bank was matched by stem only), so the old TKP
 * options came back; they are set right once.
 */
const RECHECK_KEY = 'importedBundlesCheck';
const RECHECK = 2;
let running: Promise<number> | null = null;

/** The edition of a bundle row: its id and when its first set was exported, which changes whenever the row is rebuilt. */
export const editionOf = (id: string, revision: string | null | undefined) => (revision ? `${id}@${revision}` : id);

/**
 * Add the ready-made sets the account may read (row-level security decides: every account gets the
 * trial sets, subscribers also the paid ones) whose current edition this browser does not have yet.
 * A new edition of a bundle is added beside the sets of the old one, which stay with their history;
 * a set whose questions are all in the bank already is skipped. Returns how many sets were added.
 */
export function importStarterBundles(): Promise<number> {
  running ??= run().finally(() => (running = null));
  return running;
}

async function run(): Promise<number> {
  const supabase = await getSupabase();
  if (!supabase) return 0;
  const done = new Set(((await db.meta.get(KEY))?.value as string[] | undefined) ?? []);
  const recheck = (((await db.meta.get(RECHECK_KEY))?.value as number | undefined) ?? 0) < RECHECK;
  const { data, error } = await supabase.from('bundles').select('id, revision:data->sets->0->>exportedAt').order('sort');
  if (error) throw error;
  const rows = (data ?? []) as { id: string; revision: string | null }[];
  let added = 0;
  for (const { id, revision } of rows) {
    const edition = editionOf(id, revision);
    if (done.has(edition) && !recheck) continue;
    const { data: row, error: e } = await supabase.from('bundles').select('id, data').eq('id', id).single();
    if (e) throw e;
    for (const shared of parseSharedFile(row.data).sets) {
      // A set of this edition already here is brought back to the edition's questions.
      const here = await db.sets.filter((s) => s.source === 'bank' && s.name === shared.set.name).first();
      if (here) {
        await refreshFromShared(here, shared);
        continue;
      }
      // Added before and since deleted by the learner: it stays deleted.
      if (done.has(edition) || (await isAllKnown(shared))) continue;
      await importShared(shared);
      added++;
    }
    done.add(edition);
    await db.meta.put({ key: KEY, value: [...done] });
  }
  if (recheck) await db.meta.put({ key: RECHECK_KEY, value: RECHECK });
  return added;
}
