/*
 * The password rule, the same one set in Supabase (Authentication → Sign In / Providers → Email:
 * minimum length 8; lowercase, uppercase letters and digits). Checked here first so the learner
 * sees what is missing in Indonesian, before the server refuses it.
 */
export const PASSWORD_RULE = 'Minimal 8 karakter, dengan huruf kecil, huruf besar, dan angka.';

/** What a new password still lacks, or null when it follows the rule. */
export function passwordProblem(pw: string): string | null {
  const missing = [!/[a-z]/.test(pw) && 'huruf kecil', !/[A-Z]/.test(pw) && 'huruf besar', !/[0-9]/.test(pw) && 'angka'].filter(Boolean) as string[];
  if (pw.length < 8) return `Kata sandi minimal 8 karakter${missing.length ? `, dengan ${list(missing)}` : ''}.`;
  if (missing.length) return `Kata sandi perlu ${list(missing)}.`;
  return null;
}

const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} dan ${xs[xs.length - 1]}`);

/** The server's refusal of a weak password ("Password should be at least…", "…contain at least one character of each…"), in Indonesian. */
export const isWeakPasswordError = (m: string) => /Password should|weak[_ ]password/i.test(m);
