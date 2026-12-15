/*
 * A sign-in that came back with ?code=… but cannot be finished in this browser.
 *
 * With PKCE, the "Masuk dengan Google" click stores a code verifier in the browser it was made in, and
 * only that browser can trade the returned ?code=… for a session. Learners who open SKORIN inside
 * another app (the Google app's search results, WhatsApp) can start in that app's browser and land
 * back in Chrome, which has no verifier: supabase-js then ignores the code without an error, and the
 * learner saw the login page again with no word of what happened. Their account is made all the same.
 *
 * What the app does instead: when the page clearly came straight back from Google, it starts the
 * Google sign-in once more from this browser (Google lets it through at once, so the learner sees a
 * short reload); otherwise, or when that already happened a moment ago, the login page says why and
 * what to tap.
 */

/** Set while the one automatic retry is under way, so a second failure shows the notice instead of looping. */
export const RETRY_KEY = 'skorin.loginRetryAt';
/** Read once by the login page: the reason it is shown again. */
export const NOTICE_KEY = 'skorin.loginNotice';
/** A retry older than this is a new attempt, not the same one failing again. */
export const RETRY_WINDOW_MS = 5 * 60_000;

export const STRANDED_NOTICE =
  'Proses masuk belum selesai, biasanya karena halaman dibuka dari aplikasi lain (misalnya WhatsApp atau aplikasi Google) lalu pindah browser. Akun Anda aman: ketuk "Masuk dengan Google" sekali lagi. Baru mengonfirmasi email? Email Anda sudah terkonfirmasi, silakan masuk dengan email dan kata sandi.';

/** Query parameters of a PKCE sign-in callback: the code, and the flow id newer supabase-js adds. */
const CALLBACK_PARAMS = ['code', 'sb_flow_id'];

/** Whether this address carries a sign-in code (in the query, before the hash router's #/path). */
export function hasSignInCode(href: string): boolean {
  return new URL(href).searchParams.has('code');
}

/** The same address without the sign-in code, keeping the path and the #/route. */
export function withoutSignInCode(href: string): string {
  const url = new URL(href);
  for (const p of CALLBACK_PARAMS) url.searchParams.delete(p);
  return url.toString();
}

/**
 * Retry Google sign-in once when the page came straight back from Google; otherwise show the notice.
 * An email link (sign-up confirmation, new password) never retries: it is not a Google sign-in.
 */
export function strandedNextStep(referrer: string, lastRetryAt: number | null, now: number): 'retry' | 'notice' {
  const fromGoogle = /^https:\/\/accounts\.google\.com\//.test(referrer);
  const retriedJustNow = lastRetryAt !== null && now - lastRetryAt >= 0 && now - lastRetryAt < RETRY_WINDOW_MS;
  return fromGoogle && !retriedJustNow ? 'retry' : 'notice';
}
