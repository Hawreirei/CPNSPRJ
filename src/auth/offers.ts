import { callFunction, getSupabase } from '../lib/supabase';
import type { PlanOffer, Profile } from './plan';

/**
 * The plans on sale (row-level security returns only active ones). Empty while sales are closed,
 * for example before the payment account is ready; throws when the server could not be reached.
 */
export async function fetchPlans(): Promise<PlanOffer[]> {
  const supabase = await getSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase.from('plans').select('id, name, price, days, lynk_url, list_price').order('sort');
  if (error) throw error;
  return (data as PlanOffer[] | null) ?? [];
}

/** Ask the server to give this account its Lynk.id orders: those paid with its email, or one by its number and email. */
export const claimOrders = (order?: { ref: string; email: string }) => callFunction<{ activated: number; profile: Profile | null }>('billing', { action: 'claim', ...order });
