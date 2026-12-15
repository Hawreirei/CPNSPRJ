// Session keys shared by the login page and auth/strandedLogin.ts, which is loaded only when a sign-in strands.

/** Set while the one automatic retry is under way, so a second failure shows the notice instead of looping. */
export const RETRY_KEY = 'skorin.loginRetryAt';
/** The text the login page shows once: why it is shown again, and what to tap. */
export const NOTICE_KEY = 'skorin.loginNotice';
