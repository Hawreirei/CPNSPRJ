import { admin, json } from '../_shared/common.ts';
import { isPaymentPaid } from '../_shared/mayar.ts';

/**
 * Mayar calls this when a payment arrives. The payload is never trusted on its own: it only says
 * which payment to look at, and Mayar's API is asked whether that payment is really paid.
 * Register as: https://<project>.supabase.co/functions/v1/mayar-webhook?token=<MAYAR_WEBHOOK_TOKEN>
 */

/** Every string in the payload that could be a payment id. */
function ids(v: unknown, out = new Set<string>()): Set<string> {
  if (typeof v === 'string' && v.length >= 6 && v.length <= 100) out.add(v);
  else if (Array.isArray(v)) v.forEach((x) => ids(x, out));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => ids(x, out));
  return out;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ ok: true });
  const token = Deno.env.get('MAYAR_WEBHOOK_TOKEN');
  if (token && new URL(req.url).searchParams.get('token') !== token) return json({ error: 'token' }, 401);
  const payload = await req.json().catch(() => null);
  if (!payload) return json({ ok: true });
  const db = admin();
  const data = (payload.data ?? payload) as Record<string, unknown>;

  const candidates = [...ids(payload)];
  let { data: matches } = await db.from('payments').select('id, mayar_id').eq('status', 'pending').in('mayar_id', candidates.slice(0, 200));
  if (!matches?.length) {
    // Our own payments.id, sent to Mayar as extraData.paymentId when the request was created.
    const ours = candidates.filter((c) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(c)).slice(0, 200);
    if (ours.length) ({ data: matches } = await db.from('payments').select('id, mayar_id').eq('status', 'pending').in('id', ours).not('mayar_id', 'is', null));
  }
  if (!matches?.length) {
    // Fall back to the buyer's email and the amount, among recent open payments.
    const email = String(data.customerEmail ?? data.email ?? '').toLowerCase();
    const amount = Number(data.amount ?? 0);
    if (email && amount) {
      const { data: users } = await db.from('profiles').select('id').ilike('email', email);
      const since = new Date(Date.now() - 3 * 24 * 3600_000).toISOString();
      if (users?.length)
        ({ data: matches } = await db
          .from('payments')
          .select('id, mayar_id')
          .eq('status', 'pending')
          .eq('amount', amount)
          .in(
            'user_id',
            users.map((u) => u.id),
          )
          .gte('created_at', since)
          .not('mayar_id', 'is', null));
    }
  }
  let activated = 0;
  for (const p of matches ?? []) {
    try {
      const { paid, raw } = await isPaymentPaid(p.mayar_id);
      if (paid && (await db.rpc('apply_payment', { p_id: p.id, p_raw: { webhook: payload, mayar: raw } })).data) activated++;
    } catch (e) {
      console.error('webhook verify', p.id, (e as Error).message);
    }
  }
  console.log('mayar webhook', payload.event ?? '', 'matched', matches?.length ?? 0, 'activated', activated);
  return json({ ok: true, activated });
});
