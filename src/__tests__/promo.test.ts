import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PROMO, promoActive } from '../domain/promo';

describe('year-end sale', () => {
  it('runs through 3 January 2027, 23.59 WIB', () => {
    expect(promoActive(Date.parse('2027-01-03T23:59:59+07:00'))).toBe(true);
    expect(promoActive(Date.parse('2027-01-04T00:00:00+07:00'))).toBe(false);
  });

  it('is the same in public/harga.html', () => {
    const html = readFileSync('public/harga.html', 'utf8');
    for (const text of [PROMO.endsAt, PROMO.label, `data-promo="${PROMO.monthly}"`, `data-promo="${PROMO.lifetime}"`]) expect(html).toContain(text);
  });
});
