import { admin, ilikeExact, json } from '../_shared/common.ts';
import { lynkPaid, lynkSignature, matchPlan, parseLynk } from '../_shared/lynk.ts';

/**
 * Lynk.id calls this for every completed order (Settings → Integrations → Webhooks). The order is
 * kept in lynk_orders and the plan goes to the account with the buyer's email; an order whose email
 * has no account yet waits for it (see claim_lynk_order). Lynk.id offers no API to check an order,
 * so the secret token in the URL is what keeps others out.
 * Register as: https://<project>.supabase.co/functions/v1/lynk-webhook?token=<LYNK_WEBHOOK_TOKEN>
 */

Deno.serve(async (req) => {
  // "Test URL" in Lynk.id may send anything: answer every request that carries the token with 200.
  if (req.method !== 'POST') return json({ ok: true });
  const token = Deno.env.get('LYNK_WEBHOOK_TOKEN');
  if (!token) return json({ error: 'LYNK_WEBHOOK_TOKEN belum diisi di Supabase.' }, 503);
  if (new URL(req.url).searchParams.get('token') !== token) return json({ error: 'token' }, 401);

  const text = await req.text();
  let payload: unknown;
  try {
    payload = JSON.parse(text);
  } catch {
    return json({ ok: true, ignored: 'bukan JSON' });
  }
  const order = parseLynk(payload);
  if (!order) {
    console.log('lynk: tanpa nomor pesanan atau email', text.slice(0, 1000));
    return json({ ok: true, ignored: 'tanpa nomor pesanan atau email' });
  }
  // Test URL: the sample order is public (same number and email for everyone), so it is never kept.
  if (order.test) return json({ ok: true, ignored: 'test', parsed: order });
  if (!lynkPaid(order)) return json({ ok: true, ignored: `status ${order.state}` });

  // Recorded for the logs only: Lynk.id does not document its signature, so a mismatch is not refused.
  const key = Deno.env.get('LYNK_MERCHANT_KEY');
  const sent = req.headers.get('x-signature');
  if (key && sent) console.log('lynk: signature', (await lynkSignature(order, key)) === sent.toLowerCase() ? 'cocok' : 'tidak cocok', order.ref);

  const db = admin();
  const { data: plans } = await db.from('plans').select('id, price, lynk_title');
  const plan = matchPlan(order, plans ?? []);
  const { error } = await db.from('lynk_orders').upsert({ ref: order.ref, email: order.email, plan, amount: order.amount, payload }, { onConflict: 'ref', ignoreDuplicates: true });
  if (error) {
    console.error('lynk: simpan pesanan', error.message);
    return json({ error: 'gagal menyimpan' }, 500);
  }
  if (!plan) {
    console.log('lynk: pesanan tanpa paket yang cocok', order.ref, order.titles, order.prices);
    return json({ ok: true, plan: null });
  }

  // Only to an account whose email is verified, so nobody can sign up with a buyer's email and take the order.
  const { data: owners } = await db.from('profiles').select('id').ilike('email', ilikeExact(order.email)).limit(1);
  let claimed = false;
  if (owners?.[0]) {
    const { data: u } = await db.auth.admin.getUserById(owners[0].id);
    if (u.user?.email_confirmed_at) claimed = !!(await db.rpc('claim_lynk_order', { p_ref: order.ref, p_user: owners[0].id })).data;
  }
  return json({ ok: true, plan, claimed });
});
