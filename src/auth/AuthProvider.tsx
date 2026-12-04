import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { getSupabase, SAAS } from '../lib/supabase';
import { hasPaidAccess, type Profile } from './plan';
import { ensureCloudKey } from './cloudKey';
import { importStarterBundles } from './starter';
import { AuthContext } from './context';

/** The signed-in account's profile; row-level security returns only their own. */
async function fetchProfile(): Promise<Profile | null> {
  const supabase = await getSupabase();
  if (!supabase) return null;
  const { data } = await supabase.from('profiles').select('id, email, plan, plan_expires_at').maybeSingle();
  return (data as Profile | null) ?? null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!SAAS);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const refreshProfile = useCallback(async () => {
    const p = await fetchProfile();
    setProfile(p);
    return p;
  }, []);

  useEffect(() => {
    if (!SAAS) return;
    let live = true;
    let unsubscribe = () => {};
    void getSupabase()
      .then(async (supabase) => {
        if (!supabase || !live) return;
        const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
          setSession(s);
          // Came back from "Lupa kata sandi": straight to the form for a new one.
          if (event === 'PASSWORD_RECOVERY') location.hash = '#/akun?sandi=baru';
        });
        unsubscribe = () => sub.subscription.unsubscribe();
        const { data } = await supabase.auth.getSession();
        if (!live) return;
        setSession(data.session);
        setReady(true);
      })
      .catch((e: unknown) => {
        // Offline before the library was cached: show the login page rather than a blank screen.
        console.warn('Akun belum bisa dimuat:', e);
        if (live) setReady(true);
      });
    return () => {
      live = false;
      unsubscribe();
    };
  }, []);

  const userId = session?.user.id;
  // A profile read for an account that has since signed out is not shown.
  const own = profile && profile.id === userId ? profile : null;
  useEffect(() => {
    if (!userId) return;
    let live = true;
    void fetchProfile().then((p) => live && setProfile(p));
    void ensureCloudKey();
    return () => {
      live = false;
    };
  }, [userId]);

  // Ready-made sets: those for every account at the first login, and those for subscribers once paid.
  const paid = hasPaidAccess(own);
  useEffect(() => {
    if (userId) void importStarterBundles().catch((e) => console.warn('Paket soal belum bisa dimuat:', e));
  }, [userId, paid]);

  const signOut = useCallback(async () => {
    await (await getSupabase())?.auth.signOut();
    setProfile(null);
  }, []);

  return <AuthContext.Provider value={{ ready, session, profile: own, paid, refreshProfile, signOut }}>{children}</AuthContext.Provider>;
}
