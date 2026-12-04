import { db } from '../db';
import { parseSharedFile } from '../domain/share';
import { importMany } from '../engine/share';
import { getSupabase } from '../lib/supabase';

/** Bundle ids already added to this browser, so a set the learner deleted does not come back. */
const KEY = 'importedBundles';
let running: Promise<number> | null = null;

/**
 * Add the ready-made sets the account may read (row-level security decides: every account gets the
 * trial sets, subscribers also the paid ones) that this browser does not have yet. Returns how many
 * sets were added.
 */
export function importStarterBundles(): Promise<number> {
  running ??= run().finally(() => (running = null));
  return running;
}

async function run(): Promise<number> {
  const supabase = await getSupabase();
  if (!supabase) return 0;
  const done = new Set(((await db.meta.get(KEY))?.value as string[] | undefined) ?? []);
  const { data, error } = await supabase.from('bundles').select('id').order('sort');
  if (error) throw error;
  const fresh = (data ?? []).map((r) => r.id as string).filter((id) => !done.has(id));
  let added = 0;
  for (const id of fresh) {
    const { data: row, error: e } = await supabase.from('bundles').select('id, data').eq('id', id).single();
    if (e) throw e;
    const { sets } = parseSharedFile(row.data);
    added += (await importMany(sets)).length;
    done.add(id);
    await db.meta.put({ key: KEY, value: [...done] });
  }
  return added;
}
