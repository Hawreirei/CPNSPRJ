import { admin, caller, cors, env, fail, inTrial, isPaid, json, profileOf } from '../_shared/common.ts';

/**
 * AI for subscribers and trial accounts, with the owner's key kept here: the app sends the prompt,
 * this checks the plan (a trial: its 2 days, its one new set and its token cap) and the month's
 * fair-use limit, calls Gemini, and records the tokens used.
 */

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const MAX_PROMPT_CHARS = 400_000;
const MAX_IMAGES = 4;
const MAX_IMAGE_CHARS = 8_000_000;

interface Body {
  system?: string;
  prompt?: string;
  images?: { mimeType: string; data: string }[];
  maxTokens?: number;
  /** Set when the request writes questions for a new set: the set's id. Trial accounts may fill one. */
  newSet?: string;
}

function thinkingFor(model: string): Record<string, unknown> | undefined {
  if (/^gemini-(flash|flash-lite|pro)-latest$/.test(model)) return { thinkingLevel: 'low' };
  const m = model.match(/^gemini-(\d+(?:\.\d+)?)-(flash-lite|flash|pro)/);
  if (!m) return undefined;
  const v = Number(m[1]);
  if (v >= 3) return { thinkingLevel: 'low' };
  if (v >= 2.5) return { thinkingBudget: m[2] === 'pro' ? 128 : 0 };
  return undefined;
}

async function gemini(model: string, b: Body, withThinking: boolean) {
  const thinkingConfig = withThinking ? thinkingFor(model) : undefined;
  const res = await fetch(`${GEMINI_BASE}/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env('GEMINI_API_KEY') },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: b.system ?? '' }] },
      contents: [{ role: 'user', parts: [...(b.images ?? []).map((i) => ({ inlineData: { mimeType: i.mimeType, data: i.data } })), { text: b.prompt }] }],
      generationConfig: { responseMimeType: 'application/json', maxOutputTokens: Math.min(b.maxTokens ?? 32768, 65536), ...(thinkingConfig ? { thinkingConfig } : {}) },
    }),
  });
  return { res, body: (await res.json().catch(() => ({}))) as Record<string, any> };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return fail(405, 'Metode tidak didukung.');
  try {
    const user = await caller(req);
    if (!user) return fail(401, 'Sesi login berakhir. Masuk lagi untuk memakai AI.');
    const db = admin();
    const profile = await profileOf(db, user.id);
    const paid = isPaid(profile);
    const trial = !paid && inTrial(profile);
    if (!paid && !trial)
      return fail(
        402,
        profile?.plan === 'trial'
          ? 'Masa trial 2 hari sudah berakhir. Buka halaman Akun untuk berlangganan atau membeli akses selamanya.'
          : 'Fitur AI hanya untuk pelanggan. Buka halaman Akun untuk berlangganan atau membeli akses selamanya.',
        { code: 'needs_plan' },
      );
    const b = (await req.json()) as Body;

    // Trial: one new set. The first set that asks for questions is the trial's set; another is refused.
    if (trial && b.newSet) {
      const setId = String(b.newSet).slice(0, 100);
      if (!profile!.trial_set_id) {
        await db.from('profiles').update({ trial_set_id: setId }).eq('id', user.id).is('trial_set_id', null);
        profile!.trial_set_id = (await profileOf(db, user.id))?.trial_set_id ?? setId;
      }
      if (profile!.trial_set_id !== setId) return fail(402, 'Akun trial hanya bisa membuat 1 set soal baru. Berlangganan untuk membuat set lainnya.', { code: 'trial_set_used' });
    }

    // Fair use: per calendar month for subscribers (Asia/Jakarta is close enough to UTC), the whole trial for trial accounts.
    let cap: number;
    const start = new Date();
    if (trial) {
      cap = Number(env('TRIAL_OUTPUT_TOKENS', '150000'));
      start.setTime(0);
    } else {
      const { data: plan } = await db.from('plans').select('monthly_output_tokens').eq('id', profile!.plan).maybeSingle();
      cap = plan?.monthly_output_tokens ?? 1_500_000;
      start.setUTCDate(1);
      start.setUTCHours(0, 0, 0, 0);
    }
    const { data: rows } = await db.from('ai_usage').select('output_tokens').eq('user_id', user.id).gte('at', start.toISOString());
    const used = (rows ?? []).reduce((n: number, r: { output_tokens: number }) => n + (r.output_tokens ?? 0), 0);
    if (used >= cap)
      return trial
        ? fail(429, 'Kuota AI untuk masa trial sudah habis. Berlangganan untuk memakai AI lagi.', { code: 'trial_cap', used, cap })
        : fail(429, 'Batas wajar pemakaian AI bulan ini sudah habis. Kuota kembali penuh tanggal 1 bulan depan.', { code: 'monthly_cap', used, cap });

    if (typeof b.prompt !== 'string' || !b.prompt) return fail(400, 'Prompt kosong.');
    if (b.prompt.length + (b.system?.length ?? 0) > MAX_PROMPT_CHARS) return fail(413, 'Permintaan terlalu panjang.');
    if ((b.images?.length ?? 0) > MAX_IMAGES || b.images?.some((i) => !/^image\/(jpeg|png|webp)$/.test(i.mimeType) || i.data.length > MAX_IMAGE_CHARS))
      return fail(413, 'Gambar terlalu banyak atau terlalu besar.');

    const model = env('AI_MODEL', 'gemini-flash-latest');
    let { res, body } = await gemini(model, b, true);
    if (res.status === 400 && /think/i.test(JSON.stringify(body))) ({ res, body } = await gemini(model, b, false));
    if (!res.ok) {
      const msg = body?.error?.message ?? `HTTP ${res.status}`;
      console.error('gemini', res.status, msg);
      // Quota or overload on the owner's key: the app retries later.
      if (res.status === 429 || res.status >= 500) return fail(503, 'Server AI sedang sibuk. Coba lagi sebentar lagi.', { retryable: true, retryAfterMs: 20000 });
      return fail(502, `AI menolak permintaan: ${msg}`);
    }
    if (body.promptFeedback?.blockReason) return fail(422, `Permintaan diblokir AI: ${body.promptFeedback.blockReason}`);
    const cand = body.candidates?.[0];
    const text = (cand?.content?.parts ?? [])
      .filter((p: { thought?: boolean }) => !p.thought)
      .map((p: { text?: string }) => p.text ?? '')
      .join('');
    const usage = body.usageMetadata ?? {};
    const inputTokens = usage.promptTokenCount ?? 0;
    const outputTokens = (usage.candidatesTokenCount ?? 0) + (usage.thoughtsTokenCount ?? 0);
    await db.from('ai_usage').insert({ user_id: user.id, model, input_tokens: inputTokens, output_tokens: outputTokens });
    if (!text) return fail(503, `AI tidak mengembalikan teks (${cand?.finishReason ?? 'unknown'}).`, { retryable: true });
    return json({ text, inputTokens, outputTokens, model, used: used + outputTokens, cap });
  } catch (e) {
    console.error(e);
    return fail(500, (e as Error).message);
  }
});
