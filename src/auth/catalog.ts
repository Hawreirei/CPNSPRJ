import { getSupabase } from '../lib/supabase';

/** A ready-made set as the catalog lists it: its name and size, never its questions. */
export interface CatalogSet {
  bundleId: string;
  name: string;
  questions: number;
  sections: { subtest: string; count: number }[];
}

interface CatalogRow {
  id: string;
  access: 'all' | 'paid';
  sets: { name: string; questions: number; sections: { subtest: string; count: number }[] }[] | null;
}

/** The sets of the subscriber-only bundles, in the catalog's order. */
export function paidSets(rows: CatalogRow[]): CatalogSet[] {
  return rows.filter((r) => r.access === 'paid').flatMap((r) => (r.sets ?? []).map((s) => ({ bundleId: r.id, ...s, sections: s.sections ?? [] })));
}

/**
 * The subscriber-only sets, which a trial account sees locked until it subscribes. Read from
 * bundle_catalog(), which gives every signed-in account the names and sizes but not the questions.
 * Empty without accounts or when the catalog cannot be read.
 */
export async function lockedSets(): Promise<CatalogSet[]> {
  const supabase = await getSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('bundle_catalog');
  if (error) {
    console.warn('Daftar paket belum bisa dimuat:', error.message);
    return [];
  }
  return paidSets((data ?? []) as CatalogRow[]);
}
