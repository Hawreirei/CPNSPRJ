import type { SupabaseClient } from '@supabase/supabase-js';

/*
 * Accounts and subscriptions (SaaS mode). The project URL and its publishable key are public by
 * design: what a signed-in user may read or change is decided by row-level security and the Edge
 * Functions, never by this file. Without them (local development, the e2e tests) the app runs as
 * before: no login, data only in this browser, the learner's own API keys.
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

/** True when the app runs with accounts: login required, AI through the server for subscribers. */
export const SAAS = !!(url && key);

let client: Promise<SupabaseClient | null> | null = null;

/**
 * The Supabase client, loaded on first use so the library stays out of the startup bundle; null
 * without accounts. Creating it also finishes a Google or email sign-in that came back with ?code=….
 */
export function getSupabase(): Promise<SupabaseClient | null> {
  client ??= SAAS
    ? import('@supabase/supabase-js').then(({ createClient }) =>
        createClient(url!, key!, {
          // PKCE: Google and email links come back with ?code=…, which leaves the hash router's #/path alone.
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' },
        }),
      )
    : Promise.resolve(null);
  return client;
}

export const functionsUrl = (name: string) => `${url}/functions/v1/${name}`;

/** The signed-in user's access token, for calling the Edge Functions. */
export async function accessToken(): Promise<string> {
  const supabase = await getSupabase();
  if (!supabase) throw new Error('Akun tidak aktif di versi ini.');
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('Sesi login berakhir. Masuk lagi.');
  return token;
}

/** POST to an Edge Function as the signed-in user; throws the function's own message on failure. */
export async function callFunction<T>(name: string, body: unknown): Promise<T> {
  const res = await fetch(functionsUrl(name), {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${await accessToken()}`, apikey: key ?? '' },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new Error(data.error ?? `Server error ${res.status}`);
  return data as T;
}
