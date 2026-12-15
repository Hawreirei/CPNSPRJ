import { db } from '../db';
import { parseSharedFile } from '../domain/share';
import { mergeSetsInto } from '../engine/sets';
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
 * options came back; they are set right once. 3: an account keeps one set per ready-made set, so the
 * copies older editions left beside each other are folded into one.
 */
const RECHECK_KEY = 'importedBundlesCheck';
const RECHECK = 3;
let running: Promise<number> | null = null;

/** The edition of a bundle row: its id and when its first set was exported, which changes whenever the row is rebuilt. */
export const editionOf = (id: string, revision: string | null | undefined) => (revision ? `${id}@${revision}` : id);

/** A ready-made set's name without its edition: "SKD Lengkap 3: Tryout Premium (Edisi 3)" is "SKD Lengkap 3: Tryout Premium". */
export const withoutEdition = (name: string) => name.replace(/\s*\(Edisi \d+\)$/, '');

/** The account's copies of a ready-made set, of any edition, oldest first, so every device keeps the same one. */
const copiesOf = async (name: string) =>
  (await db.sets.filter((s) => s.source === 'bank' && withoutEdition(s.name) === withoutEdition(name)).toArray()).sort(
    (a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id),
  );

/**
 * Add the ready-made sets the account may read (row-level security decides: every account gets the
 * trial sets, subscribers also the paid ones) whose current edition this browser does not have yet.
 * The account keeps one set per ready-made set: a new edition takes the place of the old one's
 * questions and name in the same set, and copies of older editions are folded into it with their
 * attempts. Past attempts keep the questions they were taken with. A set whose questions are all in
 * the bank already is skipped. Returns how many sets were added.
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
      // A set of this or an older edition already here takes this edition's questions and name; other copies fold into it.
      const [keep, ...older] = await copiesOf(shared.set.name);
      if (keep) {
        const before = [keep, ...older].flatMap((s) => s.questionIds);
        await refreshFromShared(keep, shared);
        if (keep.name !== shared.set.name) await db.sets.update(keep.id, { name: shared.set.name, updatedAt: Date.now() });
        await mergeSetsInto(
          keep.id,
          older.map((s) => s.id),
          before,
        );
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
