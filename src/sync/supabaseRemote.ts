import { getSupabase } from '../lib/supabase';
import { SyncUnavailableError, type Kind, type PushRow, type Remote, type RemoteRow } from './cloudSync';

/** The table is not there (the migration has not been applied yet): sync stays off instead of retrying. */
function failure(error: { code?: string; message: string }): Error {
  return error.code === 'PGRST205' || error.code === '42P01' ? new SyncUnavailableError(error.message) : new Error(error.message);
}

/** The account's copy of the data: table `user_data`, where row-level security shows each account only its own rows. */
export async function supabaseRemote(user: string): Promise<Remote | null> {
  const supabase = await getSupabase();
  if (!supabase) return null;
  return {
    async pull(after, limit) {
      const { data, error } = await supabase.from('user_data').select('kind, id, data, deleted, seq').gt('seq', after).order('seq').limit(limit);
      if (error) throw failure(error);
      return ((data ?? []) as RemoteRow[]).map((r) => ({ ...r, seq: Number(r.seq) }));
    },
    async push(rows: PushRow[]) {
      const { data, error } = await supabase
        .from('user_data')
        .upsert(
          rows.map((r) => ({ ...r, user_id: user })),
          { onConflict: 'user_id,kind,id' },
        )
        .select('kind, id, seq');
      if (error) throw failure(error);
      return ((data ?? []) as { kind: Kind; id: string; seq: number }[]).map((r) => ({ ...r, seq: Number(r.seq) }));
    },
  };
}
