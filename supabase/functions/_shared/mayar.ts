import { env } from './common.ts';

/**
 * Mayar headless API (https://docs.mayar.id). Production: https://api.mayar.id/hl/v1, sandbox:
 * https://api.mayar.club/hl/v1 (set MAYAR_BASE_URL to test without real money).
 */
const base = () => env('MAYAR_BASE_URL', 'https://api.mayar.id/hl/v1').replace(/\/+$/, '');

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
  if (!res.ok) throw new Error(`Mayar ${res.status}: ${(body.messages as string) ?? text.slice(0, 300)}`);
  return body;
}

export interface MayarPayment {
  id: string;
  link: string;
}

/** A single payment request: a link where the buyer pays once (QRIS, VA, e-wallet, kartu). */
export async function createPayment(input: {
  name: string;
  email: string;
  mobile: string;
  amount: number;
  description: string;
  redirectUrl: string;
  expiredAt: string;
}): Promise<MayarPayment> {
  const body = await call('/payment/create', { method: 'POST', body: JSON.stringify(input) });
  const data = (body.data ?? {}) as Record<string, unknown>;
  const id = String(data.id ?? '');
  const link = String(data.link ?? '');
  if (!id || !link) throw new Error('Mayar tidak mengembalikan link pembayaran.');
  return { id, link };
}

const PAID = /^(paid|success|settlement|settled|lunas)$/i;

/** Whether Mayar says the payment request has been paid, read from Mayar itself (never from the caller). */
export async function isPaymentPaid(mayarId: string): Promise<{ paid: boolean; raw: Record<string, unknown> }> {
  const body = await call(`/payment/${encodeURIComponent(mayarId)}`);
  const data = (body.data ?? {}) as Record<string, unknown>;
  const status = String(data.status ?? data.transactionStatus ?? '');
  return { paid: PAID.test(status), raw: data };
}
