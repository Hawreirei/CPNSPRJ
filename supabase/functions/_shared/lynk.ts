/**
 * Lynk.id webhooks. What Lynk.id's "Test URL" sends: { event: 'payment.received', data: { message_id,
 * message_title, message_desc, message_action, message_data: { refId, customer: { name, email, phone },
 * items: [{ title, price, qty }], totals: { totalPrice, discount, convenienceFee, grandTotal } } } }.
 * Every field is also looked for under a few other names (snake_case, flatter payloads), so a renamed
 * field does not lose an order. Pure (no Deno APIs): the app's unit tests run it too.
 */

export interface LynkOrder {
  ref: string;
  email: string;
  /** What the buyer paid (grand total). */
  amount: number | null;
  /** Every amount that can say which plan this is: the items' price, the total before and after discount and fees. */
  prices: number[];
  titles: string[];
  messageId: string | null;
  /** The event or status Lynk.id sent, if any. */
  state: string | null;
  /** Lynk.id's "Test URL" sample, not an order. */
  test: boolean;
}

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Obj) : null);
const str = (...vs: unknown[]): string | null => {
  for (const v of vs) if ((typeof v === 'string' && v.trim()) || typeof v === 'number') return String(v).trim();
  return null;
};
/** 149000, "149000", "149.000", "Rp 149.000": rupiah have no decimals. */
const num = (...vs: unknown[]): number | null => {
  for (const v of vs) {
    if (typeof v === 'number' && Number.isFinite(v)) return Math.round(v);
    if (typeof v === 'string' && /\d/.test(v)) return Number(v.replace(/[.,]00$/, '').replace(/\D/g, ''));
  }
  return null;
};

export function parseLynk(payload: unknown): LynkOrder | null {
  const root = obj(payload);
  if (!root) return null;
  const data = obj(root.data);
  const md = obj(data?.message_data) ?? obj(root.message_data) ?? data ?? root;
  const customer = obj(md.customer) ?? obj(md.buyer) ?? obj(md.user) ?? md;
  const email = str(customer.email, md.customer_email, md.email, md.buyer_email)?.toLowerCase() ?? null;
  const items = (Array.isArray(md.items) ? md.items : Array.isArray(md.products) ? md.products : []).map(obj).filter((i): i is Obj => !!i);
  const product = obj(md.product);
  const titles = [...items.map((i) => str(i.title, i.name, i.product_title, i.product_name)), str(md.product_title, md.product_name, product?.title, product?.name)].filter(
    (t): t is string => !!t,
  );
  const totals = obj(md.totals);
  const itemSum = items.reduce((n, i) => n + (num(i.price) ?? 0) * (num(i.qty, i.quantity) ?? 1), 0);
  const totalPrice = num(totals?.totalPrice, totals?.total_price);
  const amount = num(totals?.grandTotal, totals?.grand_total, md.grandTotal, md.grand_total, md.total_amount, md.total, md.amount) ?? totalPrice ?? (itemSum || null);
  const prices = [...new Set([itemSum, totalPrice, amount].filter((n): n is number => !!n && n > 0))];
  const messageId = str(data?.message_id, root.message_id, md.message_id);
  const ref = str(md.ref_id, md.refId, md.reference_id, md.order_id, md.invoice_id, md.transaction_id, md.id, messageId);
  if (!ref || !email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return null;
  const state = str(root.event, data?.event, md.event, md.status, md.payment_status, data?.status, root.status);
  const test = /\btest\b/i.test(`${str(data?.message_title) ?? ''} ${str(data?.message_desc) ?? ''}`);
  return { ref: ref.slice(0, 120), email, amount, prices, titles, messageId, state, test };
}

/** Lynk.id calls for completed orders; anything that says otherwise is not a payment. */
export const lynkPaid = (o: Pick<LynkOrder, 'state'>) => !o.state || !/unpaid|pending|waiting|cancel|expire|refund|fail|void/i.test(o.state);

/**
 * The plan an order is for: by the product's name first, then by price (the items' price, so a fee
 * added for the buyer or a voucher does not hide it; else the total).
 */
export function matchPlan(o: Pick<LynkOrder, 'titles' | 'prices'>, plans: { id: string; price: number; lynk_title: string | null }[]): string | null {
  const titles = o.titles.map((t) => t.toLowerCase());
  const byTitle = plans.filter((p) => p.lynk_title && titles.some((t) => t.includes(p.lynk_title!.toLowerCase())));
  if (byTitle.length === 1) return byTitle[0].id;
  for (const price of o.prices) {
    const byPrice = plans.filter((p) => p.price === price);
    if (byPrice.length) return byPrice.length === 1 ? byPrice[0].id : null;
  }
  return null;
}

/** The X-Signature the integrations describe: SHA-256 (hex) of amount, ref_id, message_id and the merchant key. */
export async function lynkSignature(o: Pick<LynkOrder, 'amount' | 'ref' | 'messageId'>, merchantKey: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${o.amount ?? ''}${o.ref}${o.messageId ?? ''}${merchantKey}`);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
