import { describe, expect, it } from 'vitest';
import { lynkPaid, lynkSignature, matchPlan, parseLynk } from '../../supabase/functions/_shared/lynk.ts';

// The shape the Lynk.id integrations document (data.message_data with ref_id, customer, items, totals).
const sample = {
  event: 'payment.received',
  data: {
    message_id: 'msg-1',
    message_data: {
      ref_id: 'LYNK-20261208-ABC123',
      customer: { name: 'Budi', email: 'Budi@Example.com', phone: '628123456789' },
      items: [{ title: 'SKORIN Akses Selamanya', qty: 1, price: 149000 }],
      totals: { total_price: 249000, grand_total: 149000 },
      created_at: '2026-12-08 10:00:00',
    },
  },
};

// What Lynk.id's "Test URL" sent (camelCase names), with this app's lifetime product and a fee for the buyer.
const real = {
  event: 'payment.received',
  data: {
    message_id: 'API_CALL_1',
    message_code: '0',
    message_title: 'Pembayaran',
    message_desc: 'Pembayaran diterima',
    message_action: 'SUCCESS',
    message_data: {
      refId: '13f8d23beeb2aacbbc01c94060cc9999',
      items: [{ qty: 1, uuid: 'u-1', price: 99000, stock: 1, title: 'SKORIN Akses Selamanya', addons: [] }],
      totals: { discount: 0, affiliate: 0, totalItem: 1, grandTotal: 101500, totalAddon: 0, totalPrice: 99000, totalShipping: 0, convenienceFee: 2500 },
      customer: { name: 'Budi', email: 'budi@example.com', phone: '0812345677889' },
      createdAt: '2026-12-08T14:30:45',
    },
  },
};

const plans = [
  { id: 'monthly', price: 49000, lynk_title: 'Langganan Bulanan' },
  { id: 'lifetime', price: 149000, lynk_title: 'Akses Selamanya' },
];

describe('Lynk.id webhook', () => {
  it('reads the order: number, buyer email (lower case), amount after discount, product', () => {
    expect(parseLynk(sample)).toEqual({
      ref: 'LYNK-20261208-ABC123',
      email: 'budi@example.com',
      amount: 149000,
      prices: [149000, 249000],
      titles: ['SKORIN Akses Selamanya'],
      messageId: 'msg-1',
      state: 'payment.received',
      test: false,
    });
  });

  it('reads what Lynk.id really sends: refId, totals in camelCase, a fee on top of the price', () => {
    const o = parseLynk(real);
    expect(o).toMatchObject({ ref: '13f8d23beeb2aacbbc01c94060cc9999', email: 'budi@example.com', amount: 101500, prices: [99000, 101500], test: false });
    // The fee does not hide the plan: the item's price is looked at first.
    const now = [
      { id: 'monthly', price: 60000, lynk_title: null },
      { id: 'lifetime', price: 99000, lynk_title: null },
    ];
    expect(matchPlan(o!, now)).toBe('lifetime');
  });

  it('marks the Test URL sample, which is never an order', () => {
    const sampleTest = { ...real, data: { ...real.data, message_title: 'TEST Webhook POST', message_desc: 'This a TEST webhook POST' } };
    expect(parseLynk(sampleTest)?.test).toBe(true);
  });

  it('copes with flatter payloads and amounts written as text', () => {
    const o = parseLynk({ order_id: 77, email: 'a@b.co', product_name: 'Langganan Bulanan SKORIN', total: 'Rp 49.000', status: 'paid' });
    expect(o).toMatchObject({ ref: '77', email: 'a@b.co', amount: 49000, titles: ['Langganan Bulanan SKORIN'], state: 'paid' });
    expect(parseLynk({ data: { message_data: { ref_id: 'X', customer: { email: 'c@d.id' }, items: [{ title: 'A', qty: 2, price: '24.500' }] } } })?.amount).toBe(49000);
  });

  it('ignores what is not an order: no number, no email, not JSON objects', () => {
    expect(parseLynk(null)).toBeNull();
    expect(parseLynk([1, 2])).toBeNull();
    expect(parseLynk({ data: { message_data: { customer: { email: 'a@b.co' } } } })).toBeNull();
    expect(parseLynk({ ref_id: 'R1', customer: { email: 'not-an-email' } })).toBeNull();
  });

  it('treats unpaid, cancelled and refunded orders as not paid', () => {
    expect(lynkPaid({ state: null })).toBe(true);
    expect(lynkPaid({ state: 'payment.received' })).toBe(true);
    expect(lynkPaid({ state: 'order.completed' })).toBe(true);
    for (const s of ['unpaid', 'PENDING', 'order.cancelled', 'expired', 'order.refunded', 'failed']) expect(lynkPaid({ state: s })).toBe(false);
  });

  it('finds the plan by product name, else by price', () => {
    expect(matchPlan({ titles: ['SKORIN Akses Selamanya'], prices: [99000] }, plans)).toBe('lifetime');
    expect(matchPlan({ titles: ['Produk lain'], prices: [49000] }, plans)).toBe('monthly');
    expect(matchPlan({ titles: ['Produk lain'], prices: [10000] }, plans)).toBeNull();
    // Without product names set, the price decides; two plans at one price decide nothing.
    const noTitles = plans.map((p) => ({ ...p, lynk_title: null }));
    expect(matchPlan({ titles: ['x'], prices: [149000] }, noTitles)).toBe('lifetime');
    expect(matchPlan({ titles: ['x'], prices: [12345, 49000] }, noTitles)).toBe('monthly');
    expect(matchPlan({ titles: [], prices: [49000] }, [...noTitles, { id: 'promo', price: 49000, lynk_title: null }])).toBeNull();
  });

  it('computes the documented signature: sha256 hex of amount, ref, message id and key', async () => {
    const sig = await lynkSignature({ amount: 149000, ref: 'R1', messageId: 'M1' }, 'key');
    expect(sig).toMatch(/^[0-9a-f]{64}$/);
    expect(sig).toBe(await lynkSignature({ amount: 149000, ref: 'R1', messageId: 'M1' }, 'key'));
    expect(sig).not.toBe(await lynkSignature({ amount: 149000, ref: 'R1', messageId: 'M1' }, 'other'));
  });
});
