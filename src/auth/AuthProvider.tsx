import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { getSupabase, SAAS } from '../lib/supabase';
import { hasAccess, hasPaidAccess, type Profile } from './plan';
import { ensureCloudKey } from './cloudKey';
import { hasSignInCode, NOTICE_KEY, RETRY_KEY, strandedNextStep, withoutSignInCode } from './strandedLogin';
import { importStarterBundles } from './starter';
import { AuthContext } from './context';
import { DB_USER, forgetAccount, opensOnReload, switchToAccount } from '../db/account';
import { startSync, stopSync, syncNow, trackChanges, whenPulled } from '../sync/cloudSync';

/** The signed-in account's profile; row-level security returns only their own. */
async function fetchProfile(): Promise<Profile | null> {
  const supabase = await getSupabase();
  if (!supabase) return null;
  const { data } = await supabase.from('profiles').select('id, email, plan, plan_expires_at, trial_ends_at, trial_set_id').maybeSingle();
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
        if (data.session) sessionStorage.removeItem(RETRY_KEY);
        else if (hasSignInCode(location.href)) {
          // Back from Google (or an email link) with a code this browser cannot trade in (strandedLogin.ts).
          history.replaceState(history.state, '', withoutSignInCode(location.href));
          const last = Number(sessionStorage.getItem(RETRY_KEY)) || null;
          if (strandedNextStep(document.referrer, last, Date.now()) === 'retry') {
            sessionStorage.setItem(RETRY_KEY, String(Date.now()));
            // Stays on the loading screen: the page goes to Google and comes back signed in.
            const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
            if (!error) return;
          }
          sessionStorage.setItem(NOTICE_KEY, '1');
        }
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
  // Signed in as an account whose data this page has not opened: the page reloads with it (db/account.ts).
  const switching = opensOnReload(userId);
  // A profile read for an account that has since signed out is not shown.
  const own = profile && profile.id === userId ? profile : null;
  useEffect(() => {
    if (!userId) return;
    if (switchToAccount(userId)) return;
    let live = true;
    void fetchProfile().then((p) => live && setProfile(p));
    void ensureCloudKey();
    return () => {
      live = false;
    };
  }, [userId]);

  // Everything the learner makes is kept in their account too, and brought in on every device they sign in on.
  const syncing = !!userId && userId === DB_USER;
  useEffect(() => {
    if (!syncing || !userId) return;
    let live = true;
    trackChanges(userId);
    void import('../sync/supabaseRemote')
      .then(({ supabaseRemote }) => supabaseRemote(userId))
      .then((remote) => {
        if (live && remote) startSync(remote);
      })
      .catch((e: unknown) => console.warn('Sinkronisasi akun belum bisa dimulai:', e));
    return () => {
      live = false;
      stopSync();
    };
  }, [syncing, userId]);

  // Ready-made sets: those for every account at the first login, and those for subscribers once paid.
  // Only after the account's own data is in, so sets it already has are not added a second time.
  const paid = hasPaidAccess(own);
  useEffect(() => {
    if (!syncing) return;
    let live = true;
    void whenPulled()
      .then(() => (live ? importStarterBundles() : 0))
      .catch((e) => console.warn('Paket soal belum bisa dimuat:', e));
    return () => {
      live = false;
    };
  }, [syncing, paid]);

  // Lock the app the moment the trial or a monthly plan runs out, without waiting for a reload.
  const [, setTick] = useState(0);
  const endsAt = own ? new Date((own.plan === 'trial' ? own.trial_ends_at : own.plan === 'monthly' ? own.plan_expires_at : null) ?? 0).getTime() : 0;
  useEffect(() => {
    const ms = endsAt - Date.now();
    if (ms <= 0 || ms > 2 ** 31 - 1) return;
    const t = setTimeout(() => setTick((n) => n + 1), ms + 1000);
    return () => clearTimeout(t);
  }, [endsAt]);
  // Until the profile is read (or while offline) nothing is locked.
  const access = !own || hasAccess(own);

  const signOut = useCallback(async () => {
    // Changes not yet in the account are sent first; whatever cannot be sent now waits in this browser for the next login.
    await Promise.race([syncNow().catch(() => undefined), new Promise((r) => setTimeout(r, 5000))]);
    stopSync();
    await (await getSupabase())?.auth.signOut();
    setProfile(null);
    // The next page opens no account's data.
    forgetAccount();
    location.reload();
  }, []);

  return <AuthContext.Provider value={{ ready: ready && !switching, session, profile: own, paid, access, refreshProfile, signOut }}>{children}</AuthContext.Provider>;
}
