import { describe, expect, it } from 'vitest';
import { hasPaidAccess, planLabel, rupiah } from '../auth/plan';

const NOW = Date.parse('2026-12-04T00:00:00Z');
const later = new Date(NOW + 86_400_000).toISOString();
const earlier = new Date(NOW - 1).toISOString();

describe('plan access (SaaS)', () => {
  it('trial and missing profiles cannot create sets', () => {
    expect(hasPaidAccess(null, NOW)).toBe(false);
    expect(hasPaidAccess({ plan: 'trial', plan_expires_at: later }, NOW)).toBe(false);
  });

  it('monthly counts only until it expires', () => {
    expect(hasPaidAccess({ plan: 'monthly', plan_expires_at: later }, NOW)).toBe(true);
    expect(hasPaidAccess({ plan: 'monthly', plan_expires_at: earlier }, NOW)).toBe(false);
    expect(hasPaidAccess({ plan: 'monthly', plan_expires_at: null }, NOW)).toBe(false);
  });

  it('lifetime never expires', () => {
    expect(hasPaidAccess({ plan: 'lifetime', plan_expires_at: null }, NOW)).toBe(true);
    expect(planLabel({ plan: 'lifetime', plan_expires_at: null }, NOW)).toBe('Akses selamanya');
  });

  it('labels each state', () => {
    expect(planLabel({ plan: 'trial', plan_expires_at: null }, NOW)).toMatch(/^Trial/);
    expect(planLabel({ plan: 'monthly', plan_expires_at: earlier }, NOW)).toBe('Langganan berakhir');
    expect(planLabel({ plan: 'monthly', plan_expires_at: later }, NOW)).toMatch(/^Langganan aktif sampai /);
  });

  it('formats rupiah', () => {
    expect(rupiah(49000)).toBe('Rp49.000');
  });
});
