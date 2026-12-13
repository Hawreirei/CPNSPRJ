import { describe, expect, it } from 'vitest';
import { paidSets } from '../auth/catalog';

describe('bundle catalog', () => {
  it('lists only the sets of subscriber-only bundles, in order', () => {
    const sections = [
      { subtest: 'TWK', count: 30 },
      { subtest: 'TIU', count: 35 },
      { subtest: 'TKP', count: 45 },
    ];
    const rows = [
      { id: 'skd-trial-1', access: 'all' as const, sets: [{ name: 'SKD Lengkap 1', questions: 110, sections }] },
      { id: 'skd-premium-3', access: 'paid' as const, sets: [{ name: 'SKD Lengkap 3', questions: 110, sections }] },
      { id: 'skd-premium-4', access: 'paid' as const, sets: null },
      { id: 'skd-premium-5', access: 'paid' as const, sets: [{ name: 'SKD Lengkap 5', questions: 110, sections: null as never }] },
    ];
    expect(paidSets(rows)).toEqual([
      { bundleId: 'skd-premium-3', name: 'SKD Lengkap 3', questions: 110, sections },
      { bundleId: 'skd-premium-5', name: 'SKD Lengkap 5', questions: 110, sections: [] },
    ]);
  });
});
