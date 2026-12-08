/**
 * Lynk.id webhooks. Lynk.id publishes no schema; the shape below follows the integrations that
 * read it (an order under data.message_data with ref_id, customer, items and totals), and every
 * field is looked for in a few likely places so a renamed field does not lose an order.
 * Pure (no Deno APIs): the app's unit tests run it too.
 */

export interface LynkOrder {
  ref: string;
  email: string;
  amount: number | null;
  titles: string[];
  messageId: string | null;
  /** The event or status Lynk.id sent, if any. */
  state: string | null;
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
  const amount = num(totals?.grand_total, md.grand_total, md.total_amount, md.total, md.amount, totals?.total_price) ?? (itemSum || null);
  const messageId = str(data?.message_id, root.message_id, md.message_id);
  const ref = str(md.ref_id, md.refId, md.reference_id, md.order_id, md.invoice_id, md.transaction_id, md.id, messageId);
  if (!ref || !email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return null;
  const state = str(root.event, data?.event, md.event, md.status, md.payment_status, data?.status, root.status);
  return { ref: ref.slice(0, 120), email, amount, titles, messageId, state };
}

/** Lynk.id calls for completed orders; anything that says otherwise is not a payment. */
export const lynkPaid = (o: Pick<LynkOrder, 'state'>) => !o.state || !/unpaid|pending|waiting|cancel|expire|refund|fail|void/i.test(o.state);

/** The plan an order is for: by the product's name first, then by the amount paid. */
export function matchPlan(o: Pick<LynkOrder, 'titles' | 'amount'>, plans: { id: string; price: number; lynk_title: string | null }[]): string | null {
  const titles = o.titles.map((t) => t.toLowerCase());
  const byTitle = plans.filter((p) => p.lynk_title && titles.some((t) => t.includes(p.lynk_title!.toLowerCase())));
  if (byTitle.length === 1) return byTitle[0].id;
  const byAmount = plans.filter((p) => o.amount !== null && p.price === o.amount);
  return byAmount.length === 1 ? byAmount[0].id : null;
}

/** The X-Signature the integrations describe: SHA-256 (hex) of amount, ref_id, message_id and the merchant key. */
export async function lynkSignature(o: Pick<LynkOrder, 'amount' | 'ref' | 'messageId'>, merchantKey: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${o.amount ?? ''}${o.ref}${o.messageId ?? ''}${merchantKey}`);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
