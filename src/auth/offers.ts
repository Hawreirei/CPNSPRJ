import { getSupabase } from '../lib/supabase';
import type { PlanOffer } from './plan';

/**
 * The plans on sale (row-level security returns only active ones). Empty while sales are closed,
 * for example before the payment account is ready; throws when the server could not be reached.
 */
export async function fetchPlans(): Promise<PlanOffer[]> {
  const supabase = await getSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase.from('plans').select('id, name, price, days').order('sort');
  if (error) throw error;
  return (data as PlanOffer[] | null) ?? [];
}
