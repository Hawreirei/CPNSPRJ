import { accessToken, functionsUrl } from '../lib/supabase';
import { ProviderError, type LlmRequest, type LlmResponse } from './types';

/**
 * SaaS mode: the request goes to the app's Edge Function, which checks the subscription and the
 * month's fair-use limit, then calls the AI with the owner's key. The learner never needs a key.
 */
export async function completeCloud(req: LlmRequest): Promise<LlmResponse> {
  let res: Response;
  try {
    res = await fetch(functionsUrl('ai'), {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${await accessToken()}` },
      body: JSON.stringify({ system: req.system, prompt: req.prompt, images: req.images, maxTokens: req.maxTokens, newSet: req.newSet }),
      signal: req.signal,
    });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('Tidak dapat menghubungi server. Periksa koneksi internet.', { retryable: true });
  }
  const data = (await res.json().catch(() => ({}))) as { text?: string; inputTokens?: number; outputTokens?: number; error?: string; retryable?: boolean; retryAfterMs?: number };
  if (!res.ok) {
    // 402: no subscription (or the trial's one set is used), 429: the fair-use limit. Neither gets better by retrying.
    throw new ProviderError(data.error ?? `Server error ${res.status}`, {
      status: res.status === 429 ? 402 : res.status,
      retryable: !!data.retryable,
      retryAfterMs: data.retryAfterMs,
    });
  }
  // completeText hands the whole reply to onText.
  return { text: data.text ?? '', inputTokens: data.inputTokens ?? 0, outputTokens: data.outputTokens ?? 0 };
}
