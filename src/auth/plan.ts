/** A learner's access, as stored in `profiles`. Pure: shared by the account page, the paywall and tests. */
export type PlanId = 'trial' | 'monthly' | 'lifetime';

export interface Profile {
  id: string;
  email: string | null;
  plan: PlanId;
  plan_expires_at: string | null;
}

export interface PlanOffer {
  id: 'monthly' | 'lifetime';
  name: string;
  price: number;
  days: number | null;
}

/** Whether the profile may create new sets and use AI: lifetime, or a monthly plan not yet expired. */
export function hasPaidAccess(p: Pick<Profile, 'plan' | 'plan_expires_at'> | null | undefined, now = Date.now()): boolean {
  if (!p) return false;
  if (p.plan === 'lifetime') return true;
  return p.plan === 'monthly' && !!p.plan_expires_at && new Date(p.plan_expires_at).getTime() > now;
}

export function planLabel(p: Pick<Profile, 'plan' | 'plan_expires_at'> | null | undefined, now = Date.now()): string {
  if (!p) return '-';
  if (p.plan === 'lifetime') return 'Akses selamanya';
  if (p.plan === 'monthly') {
    if (!hasPaidAccess(p, now)) return 'Langganan berakhir';
    const until = new Date(p.plan_expires_at!).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    return `Langganan aktif sampai ${until}`;
  }
  return 'Trial: 2 set SKD lengkap';
}

export const rupiah = (n: number) => `Rp${n.toLocaleString('id-ID')}`;
