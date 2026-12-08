import { admin, caller, cors, env, fail, ilikeExact, json, profileOf } from '../_shared/common.ts';
import { createPayment, isPaymentPaid } from '../_shared/mayar.ts';

/**
 * claim: Lynk.id orders for this account: those paid with its (verified) email, or one paid with
 * another email, given that order's number and email. checkout / verify: the same with Mayar (a
 * payment link per plan, then asking Mayar about the open payments), kept for a later switch back.
 */

function allowedReturn(url: string): boolean {
  const origins = env('APP_ORIGINS', 'https://skorin.pages.dev,https://hawreirei.github.io,http://localhost:5173,http://localhost:4173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  try {
    return origins.includes(new URL(url).origin);
  } catch {
    return false;
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return fail(405, 'Metode tidak didukung.');
  try {
    const user = await caller(req);
    if (!user) return fail(401, 'Sesi login berakhir. Masuk lagi.');
    const db = admin();
    const body = (await req.json().catch(() => ({}))) as { action?: string; plan?: string; returnUrl?: string; mobile?: string; name?: string; ref?: string; email?: string };

    if (body.action === 'claim') {
      let refs: string[];
      if (body.ref) {
        const ref = String(body.ref).trim().slice(0, 120);
        const email = String(body.email ?? '').trim();
        if (!ref || !email) return fail(400, 'Isi nomor pesanan dan email yang dipakai saat membayar di Lynk.id.');
        const { data } = await db.from('lynk_orders').select('ref').ilike('ref', ilikeExact(ref)).ilike('email', ilikeExact(email)).is('user_id', null).limit(1);
        if (!data?.length)
          return fail(404, 'Pesanan tidak ditemukan atau sudah dipakai. Periksa nomor pesanan dan email di bukti pembayaran Lynk.id, atau tunggu beberapa menit lalu coba lagi.');
        refs = data.map((o) => o.ref);
      } else {
        if (!user.email || !user.email_confirmed_at) return json({ activated: 0, profile: await profileOf(db, user.id) });
        const { data } = await db.from('lynk_orders').select('ref').ilike('email', ilikeExact(user.email)).is('user_id', null);
        refs = (data ?? []).map((o) => o.ref);
      }
      let activated = 0;
      for (const ref of refs) if ((await db.rpc('claim_lynk_order', { p_ref: ref, p_user: user.id })).data) activated++;
      return json({ activated, profile: await profileOf(db, user.id) });
    }

    if (body.action === 'checkout') {
      const { data: plan } = await db
        .from('plans')
        .select('id, name, price, active')
        .eq('id', body.plan ?? '')
        .maybeSingle();
      if (!plan?.active) return fail(400, 'Paket tidak tersedia.');
      const profile = await profileOf(db, user.id);
      if (profile?.plan === 'lifetime') return fail(400, 'Akun Anda sudah punya akses selamanya.');
      const mobile = (body.mobile ?? '').replace(/[^\d+]/g, '');
      if (!/^(\+?62|0)8\d{7,12}$/.test(mobile)) return fail(400, 'Nomor HP tidak valid. Contoh: 081234567890.');
      const returnUrl = body.returnUrl ?? '';
      if (!allowedReturn(returnUrl)) return fail(400, 'Alamat kembali tidak diizinkan. Tambahkan origin aplikasi ke secret APP_ORIGINS.');

      const { data: pay, error } = await db.from('payments').insert({ user_id: user.id, plan: plan.id, amount: plan.price }).select('id').single();
      if (error) throw error;
      const sep = returnUrl.includes('?') ? '&' : '?';
      const mayar = await createPayment({
        name: (body.name ?? '').trim().slice(0, 80) || (user.email ?? 'Pelanggan').split('@')[0],
        email: user.email ?? '',
        mobile,
        amount: plan.price,
        description: `SKORIN: ${plan.name}`,
        redirectUrl: `${returnUrl}${sep}payment=${pay.id}`,
        expiredAt: new Date(Date.now() + 24 * 3600_000).toISOString(),
        ref: pay.id,
      });
      await db.from('payments').update({ mayar_id: mayar.id, mayar_link: mayar.link }).eq('id', pay.id);
      return json({ link: mayar.link, paymentId: pay.id });
    }

    if (body.action === 'verify') {
      const since = new Date(Date.now() - 7 * 24 * 3600_000).toISOString();
      const { data: open } = await db.from('payments').select('id, mayar_id').eq('user_id', user.id).eq('status', 'pending').not('mayar_id', 'is', null).gte('created_at', since);
      let activated = 0;
      for (const p of open ?? []) {
        try {
          const { paid, raw } = await isPaymentPaid(p.mayar_id);
          if (paid && (await db.rpc('apply_payment', { p_id: p.id, p_raw: raw })).data) activated++;
        } catch (e) {
          console.error('verify', p.id, (e as Error).message);
        }
      }
      return json({ activated, profile: await profileOf(db, user.id) });
    }

    return fail(400, 'Aksi tidak dikenal.');
  } catch (e) {
    console.error(e);
    return fail(500, (e as Error).message);
  }
});
