import { SAAS } from '../lib/supabase';

/*
 * Each account has its own database in the browser, so two people who sign in on the same browser
 * never see each other's sets, history or mistakes. The database is chosen when the page loads, from
 * the account that was signed in last; signing in as someone else reloads the page (see AuthProvider).
 *
 * The first account to sign in on a browser keeps the database that was there before accounts had
 * their own (`cpns-skd-builder`), so nothing a learner made before this change is lost. Without
 * accounts (local development, the e2e tests) that one database is always used.
 */
export const BASE_DB_NAME = 'cpns-skd-builder';
/** The account the database of this page belongs to. */
const LAST_USER_KEY = 'skorin.account';
/** The account that keeps the database from before accounts had their own. */
const OWNER_KEY = 'skorin.dbOwner';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* storage blocked: the page then keeps using the database it opened */
  }
}

/** The account whose data this page shows, or null (signed out, or no accounts in this build). */
export const DB_USER: string | null = SAAS ? read(LAST_USER_KEY) : null;

/** Name of the browser database for an account (null: signed out). */
export function dbNameFor(user: string | null): string {
  if (!SAAS) return BASE_DB_NAME;
  // Signed out: a database of its own, so the login page touches nobody's data.
  if (!user) return `${BASE_DB_NAME}:guest`;
  const owner = read(OWNER_KEY);
  if (!owner) {
    write(OWNER_KEY, user);
    return BASE_DB_NAME;
  }
  return owner === user ? BASE_DB_NAME : `${BASE_DB_NAME}:${user}`;
}

const RELOADED_KEY = 'skorin.accountReload';
/** An account this tab already reloaded for without getting its database: it is not tried again. */
let blocked: string | null = null;
try {
  blocked = sessionStorage.getItem(RELOADED_KEY);
  // The reload for this account worked: a later switch back to it may reload again.
  if (blocked && blocked === DB_USER) {
    sessionStorage.removeItem(RELOADED_KEY);
    blocked = null;
  }
} catch {
  /* no sessionStorage */
}

/** Whether signing in as this account reloads the page to open its data. */
export const opensOnReload = (user: string | undefined): boolean => SAAS && !!user && user !== DB_USER && user !== blocked;

/**
 * Open this account's data: when the page holds another account's database (or none), note the
 * account and reload. Returns true when a reload was started. Reloads at most once per account per
 * tab, so a storage that refuses to remember the account cannot make the page reload forever.
 */
export function switchToAccount(user: string): boolean {
  if (!opensOnReload(user)) return false;
  write(LAST_USER_KEY, user);
  if (read(LAST_USER_KEY) !== user) return false;
  try {
    if (sessionStorage.getItem(RELOADED_KEY) === user) return false;
    sessionStorage.setItem(RELOADED_KEY, user);
  } catch {
    /* no sessionStorage: the check above still stops a loop when localStorage is blocked */
  }
  location.reload();
  return true;
}

/** After signing out: the next page load opens no account's data. */
export function forgetAccount() {
  write(LAST_USER_KEY, null);
}
