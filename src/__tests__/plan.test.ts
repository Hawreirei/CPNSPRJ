import { describe, expect, it } from 'vitest';
import { canCreateSet, hasAccess, hasPaidAccess, inTrial, planLabel, rupiah, trialLeft } from '../auth/plan';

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
    expect(planLabel({ plan: 'lifetime', plan_expires_at: null, trial_ends_at: null }, NOW)).toBe('Akses selamanya');
  });

  it('labels each state', () => {
    expect(planLabel({ plan: 'trial', plan_expires_at: null, trial_ends_at: later }, NOW)).toMatch(/^Trial sampai .*\(sisa 1 hari\)$/);
    expect(planLabel({ plan: 'trial', plan_expires_at: null, trial_ends_at: earlier }, NOW)).toBe('Masa trial berakhir');
    expect(planLabel({ plan: 'monthly', plan_expires_at: earlier, trial_ends_at: null }, NOW)).toBe('Langganan berakhir');
    expect(planLabel({ plan: 'monthly', plan_expires_at: later, trial_ends_at: null }, NOW)).toMatch(/^Langganan aktif sampai /);
  });

  it('a trial opens everything for its 2 days, with one new set', () => {
    const fresh = { plan: 'trial' as const, plan_expires_at: null, trial_ends_at: later, trial_set_id: null };
    expect(inTrial(fresh, NOW)).toBe(true);
    expect(hasAccess(fresh, NOW)).toBe(true);
    expect(canCreateSet(fresh, NOW)).toBe(true);
    // The one set is made: everything else stays open, a second set does not.
    const used = { ...fresh, trial_set_id: 'set-1' };
    expect(hasAccess(used, NOW)).toBe(true);
    expect(canCreateSet(used, NOW)).toBe(false);
  });

  it('locks everything once the trial or a monthly plan is over', () => {
    expect(hasAccess({ plan: 'trial', plan_expires_at: null, trial_ends_at: earlier, trial_set_id: null }, NOW)).toBe(false);
    expect(canCreateSet({ plan: 'trial', plan_expires_at: null, trial_ends_at: earlier, trial_set_id: null }, NOW)).toBe(false);
    expect(hasAccess({ plan: 'monthly', plan_expires_at: earlier, trial_ends_at: earlier, trial_set_id: null }, NOW)).toBe(false);
    // A paid plan is never cut short by the old trial's end or its one set.
    expect(hasAccess({ plan: 'lifetime', plan_expires_at: null, trial_ends_at: earlier, trial_set_id: 'set-1' }, NOW)).toBe(true);
    expect(canCreateSet({ plan: 'monthly', plan_expires_at: later, trial_ends_at: earlier, trial_set_id: 'set-1' }, NOW)).toBe(true);
    expect(hasAccess(null, NOW)).toBe(false);
  });

  it('says how much trial is left', () => {
    const at = (ms: number) => ({ trial_ends_at: new Date(NOW + ms).toISOString() });
    expect(trialLeft(at(2 * 86_400_000), NOW)).toBe('2 hari');
    expect(trialLeft(at(29 * 3_600_000 + 60_000), NOW)).toBe('1 hari 5 jam');
    expect(trialLeft(at(3 * 3_600_000 + 1), NOW)).toBe('3 jam');
    expect(trialLeft(at(30 * 60_000), NOW)).toBe('kurang dari 1 jam');
    expect(trialLeft(at(-1), NOW)).toBe('habis');
  });

  it('formats rupiah', () => {
    expect(rupiah(49000)).toBe('Rp49.000');
  });
});
