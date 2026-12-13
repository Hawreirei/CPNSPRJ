import { admin, caller, cors, fail, ilikeExact, json, profileOf } from '../_shared/common.ts';

/**
 * claim: Lynk.id orders for this account: those paid with its (verified) email, or one paid with
 * another email, given that order's number and email.
 */

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return fail(405, 'Metode tidak didukung.');
  try {
    const user = await caller(req);
    if (!user) return fail(401, 'Sesi login berakhir. Masuk lagi.');
    const db = admin();
    const body = (await req.json().catch(() => ({}))) as { action?: string; ref?: string; email?: string };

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

    return fail(400, 'Aksi tidak dikenal.');
  } catch (e) {
    console.error(e);
    return fail(500, (e as Error).message);
  }
});
