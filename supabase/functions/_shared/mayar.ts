import { env } from './common.ts';

/**
 * Mayar Headless API V2 (https://docs.mayar.id/api-reference-v2/introduction). V1 was retired on
 * 1 October 2026. Production: https://api.mayar.id/hl/v2. Sandbox (dashboard at web.mayar.io):
 * set MAYAR_BASE_URL to https://api.mayar.io/hl/v2 to test without real money.
 */
const base = () =>
  env('MAYAR_BASE_URL', 'https://api.mayar.id/hl/v2')
    .replace(/\/+$/, '')
    // An old V1 address left in the secret would only fail; the V2 paths live under /hl/v2.
    .replace(/\/hl\/v1$/, '/hl/v2');

class MayarError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function call(path: string, init: RequestInit = {}): Promise<Record<string, unknown>> {
  const res = await fetch(`${base()}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${env('MAYAR_API_KEY')}`, 'Content-Type': 'application/json', ...(init.headers ?? {}) },
  });
  const text = await res.text();
  let body: Record<string, unknown> = {};
  try {
    body = JSON.parse(text);
  } catch {
    // Not JSON: reported below.
  }
  // V2 wraps every answer as { statusCode, messages | message, data }.
  const code = Number(body.statusCode ?? res.status);
  if (!res.ok || code >= 400) {
    const msg = (body.messages ?? body.message ?? text.slice(0, 300)) as string;
    throw new MayarError(res.ok ? code : res.status, `Mayar ${res.ok ? code : res.status}: ${msg}`);
  }
  return body;
}

export interface MayarPayment {
  id: string;
  link: string;
}

/** A single payment request: a link where the buyer pays once (QRIS, VA, e-wallet). */
export async function createPayment(input: {
  name: string;
  email: string;
  mobile: string;
  amount: number;
  description: string;
  redirectUrl: string;
  expiredAt: string;
  /** Our payments.id, kept by Mayar with the request so a webhook can be traced back. */
  ref: string;
}): Promise<MayarPayment> {
  const { ref, ...fields } = input;
  const payload = { ...fields, extraData: { paymentId: ref } };
  let body: Record<string, unknown>;
  try {
    body = await call('/payments/create', { method: 'POST', body: JSON.stringify(payload) });
  } catch (e) {
    // Mayar refuses redirectUrl where it cannot store it; the account page and the webhook still activate the plan.
    if (!(e instanceof MayarError && e.status === 400 && /redirectUrl/i.test(e.message))) throw e;
    const { redirectUrl: _drop, ...rest } = payload;
    body = await call('/payments/create', { method: 'POST', body: JSON.stringify(rest) });
  }
  const data = (body.data ?? {}) as Record<string, unknown>;
  const id = String(data.id ?? '');
  const link = String(data.link ?? data.linkPayment ?? '');
  if (!id || !/^https?:\/\//.test(link)) throw new Error('Mayar tidak mengembalikan link pembayaran.');
  return { id, link };
}

/** Request statuses are unpaid, paid and closed; transaction statuses vary, so a few spellings count. */
const PAID = /^(paid|success|settlement|settled|lunas)$/i;

/** Whether Mayar says the payment request has been paid, read from Mayar itself (never from the caller). */
export async function isPaymentPaid(mayarId: string): Promise<{ paid: boolean; raw: Record<string, unknown> }> {
  const body = await call(`/payments/${encodeURIComponent(mayarId)}`);
  const data = (body.data ?? {}) as Record<string, unknown>;
  const transactions = Array.isArray(data.transactions) ? (data.transactions as Record<string, unknown>[]) : [];
  const paid = PAID.test(String(data.status ?? '')) || transactions.some((t) => PAID.test(String(t.status ?? '')));
  return { paid, raw: data };
}
