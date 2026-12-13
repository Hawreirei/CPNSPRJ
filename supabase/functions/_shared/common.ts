import { createClient, type SupabaseClient, type User } from 'npm:@supabase/supabase-js@2';

export const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}

export const fail = (status: number, error: string, extra: Record<string, unknown> = {}) => json({ error, ...extra }, status);

export function env(name: string, fallback?: string): string {
  const v = Deno.env.get(name) ?? fallback;
  if (v === undefined || v === '') throw new Error(`Secret ${name} belum diisi di Supabase (Edge Functions → Secrets).`);
  return v;
}

/** A value for .ilike() that matches itself only (case aside): % and _ lose their wildcard meaning. */
export const ilikeExact = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

/** Service-role client: bypasses RLS, used only inside these functions. */
export function admin(): SupabaseClient {
  return createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
}

/** The signed-in user who called the function, or null. */
export async function caller(req: Request): Promise<User | null> {
  const auth = req.headers.get('Authorization');
  if (!auth) return null;
  const { data, error } = await admin().auth.getUser(auth.replace(/^Bearer\s+/i, ''));
  return error ? null : data.user;
}

export interface Profile {
  id: string;
  email: string | null;
  plan: 'trial' | 'monthly' | 'lifetime';
  plan_expires_at: string | null;
  trial_ends_at: string | null;
  trial_set_id: string | null;
}

export const isPaid = (p: Pick<Profile, 'plan' | 'plan_expires_at'> | null) =>
  !!p && (p.plan === 'lifetime' || (p.plan === 'monthly' && !!p.plan_expires_at && new Date(p.plan_expires_at).getTime() > Date.now()));

/** A trial account still inside its 2 days. */
export const inTrial = (p: Pick<Profile, 'plan' | 'trial_ends_at'> | null) => !!p && p.plan === 'trial' && !!p.trial_ends_at && new Date(p.trial_ends_at).getTime() > Date.now();

export async function profileOf(db: SupabaseClient, userId: string): Promise<Profile | null> {
  const { data } = await db.from('profiles').select('id, email, plan, plan_expires_at, trial_ends_at, trial_set_id').eq('id', userId).maybeSingle();
  return (data as Profile | null) ?? null;
}
