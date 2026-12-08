/** A learner's access, as stored in `profiles`. Pure: shared by the account page, the paywall and tests. */
export type PlanId = 'trial' | 'monthly' | 'lifetime';

export interface Profile {
  id: string;
  email: string | null;
  plan: PlanId;
  plan_expires_at: string | null;
  /** End of the 2-day trial every new account starts with. */
  trial_ends_at: string | null;
  /** The one set a trial account has made with AI; the server fills it when that set starts. */
  trial_set_id: string | null;
}

export interface PlanOffer {
  id: 'monthly' | 'lifetime';
  name: string;
  price: number;
  days: number | null;
  /** The plan's product page on Lynk.id, where it is paid. */
  lynk_url: string | null;
  /** The price shown struck through beside the price, if any. */
  list_price: number | null;
}

/** Whether the profile may create new sets and use AI: lifetime, or a monthly plan not yet expired. */
export function hasPaidAccess(p: Pick<Profile, 'plan' | 'plan_expires_at'> | null | undefined, now = Date.now()): boolean {
  if (!p) return false;
  if (p.plan === 'lifetime') return true;
  return p.plan === 'monthly' && !!p.plan_expires_at && new Date(p.plan_expires_at).getTime() > now;
}

type PlanFields = Pick<Profile, 'plan' | 'plan_expires_at' | 'trial_ends_at' | 'trial_set_id'>;

/** A trial account inside its 2 days. */
export function inTrial(p: Pick<Profile, 'plan' | 'trial_ends_at'> | null | undefined, now = Date.now()): boolean {
  return !!p && p.plan === 'trial' && !!p.trial_ends_at && new Date(p.trial_ends_at).getTime() > now;
}

/** Whether the app may be used at all: a subscription, or a trial not yet over. */
export function hasAccess(p: PlanFields | null | undefined, now = Date.now()): boolean {
  return hasPaidAccess(p, now) || inTrial(p, now);
}

/** Whether "Buat Set" is open: subscribers always, a trial account for its one set. */
export function canCreateSet(p: PlanFields | null | undefined, now = Date.now()): boolean {
  return hasPaidAccess(p, now) || (inTrial(p, now) && !p!.trial_set_id);
}

/** Time left in the trial, e.g. "1 hari 5 jam", "3 jam", "kurang dari 1 jam". */
export function trialLeft(p: Pick<Profile, 'trial_ends_at'> | null | undefined, now = Date.now()): string {
  const ms = p?.trial_ends_at ? new Date(p.trial_ends_at).getTime() - now : 0;
  if (ms <= 0) return 'habis';
  const hours = Math.floor(ms / 3_600_000);
  if (hours < 1) return 'kurang dari 1 jam';
  const days = Math.floor(hours / 24);
  return days ? `${days} hari${hours % 24 ? ` ${hours % 24} jam` : ''}` : `${hours} jam`;
}

const dateTime = (iso: string) => new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

export function planLabel(p: Pick<Profile, 'plan' | 'plan_expires_at' | 'trial_ends_at'> | null | undefined, now = Date.now()): string {
  if (!p) return '-';
  if (p.plan === 'lifetime') return 'Akses selamanya';
  if (p.plan === 'monthly') {
    if (!hasPaidAccess(p, now)) return 'Langganan berakhir';
    const until = new Date(p.plan_expires_at!).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    return `Langganan aktif sampai ${until}`;
  }
  return inTrial(p, now) ? `Trial sampai ${dateTime(p.trial_ends_at!)} (sisa ${trialLeft(p, now)})` : 'Masa trial berakhir';
}

export const rupiah = (n: number) => `Rp${n.toLocaleString('id-ID')}`;
