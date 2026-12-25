import { getSupabase } from '../lib/supabase';
import { SyncUnavailableError, type Kind, type PushRow, type Remote, type RemoteRow } from './cloudSync';

/** The table is not there (the migration has not been applied yet): sync stays off instead of retrying. */
function failure(error: { code?: string; message: string }): Error {
  return error.code === 'PGRST205' || error.code === '42P01' ? new SyncUnavailableError(error.message) : new Error(error.message);
}

/*
 * `user_data` accepts a fixed list of kinds, and one row it refuses fails the whole request, so sync would
 * stop. Video progress (#180) therefore travels as `meta` rows with a prefixed id: it needs no migration
 * before a release, and a browser still on an older version skips meta rows it does not know.
 */
const VIEW_PREFIX = 'videoViews:';
export const toWire = <T extends { kind: Kind; id: string }>(r: T): T => (r.kind === 'videoViews' ? { ...r, kind: 'meta', id: VIEW_PREFIX + r.id } : r);
export const fromWire = <T extends { kind: Kind; id: string }>(r: T): T =>
  r.kind === 'meta' && r.id.startsWith(VIEW_PREFIX) ? { ...r, kind: 'videoViews', id: r.id.slice(VIEW_PREFIX.length) } : r;

/** The account's copy of the data: table `user_data`, where row-level security shows each account only its own rows. */
export async function supabaseRemote(user: string): Promise<Remote | null> {
  const supabase = await getSupabase();
  if (!supabase) return null;
  return {
    async pull(after, limit) {
      const { data, error } = await supabase.from('user_data').select('kind, id, data, deleted, seq').gt('seq', after).order('seq').limit(limit);
      if (error) throw failure(error);
      return ((data ?? []) as RemoteRow[]).map((r) => fromWire({ ...r, seq: Number(r.seq) }));
    },
    async push(rows: PushRow[]) {
      const { data, error } = await supabase
        .from('user_data')
        .upsert(
          rows.map((r) => ({ ...toWire(r), user_id: user })),
          { onConflict: 'user_id,kind,id' },
        )
        .select('kind, id, seq');
      if (error) throw failure(error);
      return ((data ?? []) as { kind: Kind; id: string; seq: number }[]).map((r) => fromWire({ ...r, seq: Number(r.seq) }));
    },
  };
}
