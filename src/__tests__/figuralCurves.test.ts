import { describe, expect, it } from 'vitest';
import { ART, ART_MOTIFS, artValues } from '../domain/art';
import { describePic } from '../domain/describe';
import { ARCHETYPES, makeWith } from '../domain/figural';
import { mirrorReading } from '../domain/figural/curves';
import { picKey } from '../domain/pic';
import { parseShared, SHARE_VERSION_CURVES, toShared } from '../domain/share';
import type { ArtCell, ArtMotif, Question } from '../domain/types';
import { cellSvg } from '../lib/figureSvg';
import { seeded } from './figuralHelpers';

/* Curved figures (docs/rancangan-figural-v2.md §12). figuralRecipes and figuralVariety cover their recipes with all the others. */

const by = (id: string) => ARCHETYPES.find((a) => a.id === id)!;
const CURVES = ['hair-series', 'spiral-series', 'rings-series', 'grain-series', 'growth-series', 'curve-analogy', 'cross-analogy', 'curve-matrix', 'mixed-matrix', 'curls-matrix'];
const cell = (motif: ArtMotif, v: Record<string, number>): ArtCell => ({ kind: 'art', motif, v });

describe('curved pictures', () => {
  for (const m of ART_MOTIFS)
    it(`${m}: every value of every property looks, reads and keys differently`, () => {
      const props = ART[m].props;
      const base = Object.fromEntries(props.map((p) => [p.id, artValues(p)[1]]));
      for (const p of props) {
        const cells = artValues(p).map((x) => cell(m, { ...base, [p.id]: x }));
        for (const f of [(c: ArtCell) => cellSvg(c, 72), describePic, picKey]) expect(new Set(cells.map(f)).size, `${m}.${p.id}`).toBe(cells.length);
        for (const c of cells) expect(cellSvg(c, 72)).not.toMatch(/NaN|undefined/);
      }
    });

  it('all appear in series, analogies and matrices', () => {
    const seen = (ids: string[]) =>
      new Set(
        ids.flatMap((id) =>
          Array.from({ length: 80 }, (_, i) => makeWith(by(id), 'sedang', seeded(i)).figure!.cells.flatMap((c) => (c && 'kind' in c && c.kind === 'art' ? [c.motif] : []))).flat(),
        ),
      );
    for (const ids of [CURVES.slice(0, 5), ['curve-analogy'], ['curve-matrix']]) expect(seen(ids).size).toBe(ART_MOTIFS.length);
  });
});

describe('rules picked in the Lab', () => {
  for (const id of [...CURVES.slice(0, 5), 'curls-matrix'])
    it(`${id}: every kind of rule, at every level, uses only that kind`, () => {
      for (const f of by(id).families)
        for (const d of by(id).levels)
          for (let s = 0; s < 8; s++) {
            const q = makeWith(by(id), d, seeded(s), [f.id]);
            expect(q.figureMeta!.families, `${id} ${f.id} ${d} seed ${s}`).toEqual([f.id]);
            expect(by(id).verify(q)).toBe(true);
          }
    });
});

describe('analogies', () => {
  it('refuse a change that is also a mirror image with another answer', () => {
    const hair = (dir: number, sense: number) => cell('rambut', { dir, sense, n: 4, tip: 0 });
    // Up-right to up-left, bend reversed: a quarter turn back, or mirrored left to right.
    expect(mirrorReading(hair(45, 0), hair(315, 1), hair(90, 0), hair(0, 1))).toBe(true);
    // From up-right again, both readings agree; and a plain turn has no mirror reading.
    expect(mirrorReading(hair(45, 0), hair(315, 1), hair(45, 0), hair(315, 1))).toBe(false);
    expect(mirrorReading(hair(45, 0), hair(135, 0), hair(90, 0), hair(180, 0))).toBe(false);
  });

  it('carry a rule over to another shape', () => {
    for (let s = 0; s < 40; s++) {
      const [a, b, c] = makeWith(by('cross-analogy'), 'sulit', seeded(s)).figure!.cells as ArtCell[];
      expect(a.motif).toBe(b.motif);
      expect(c.motif).not.toBe(a.motif);
    }
  });
});

describe('sharing', () => {
  const file = (q: Question) =>
    toShared('Lengkung', { sections: [{ subtest: 'TIU', count: 1, topics: [q.topic], difficulty: 'sulit' }], durationMinutes: 10, passing: { TIU: 0 } } as never, [q]);
  it('marks curved sets for older versions, and reads them back unchanged', () => {
    for (const id of CURVES) {
      const q = makeWith(by(id), 'sulit', seeded(2));
      const s = file(q);
      expect(s.version, id).toBe(SHARE_VERSION_CURVES);
      const back = parseShared(JSON.parse(JSON.stringify(s)));
      expect(back.questions[0].figure, id).toEqual(q.figure);
      expect(back.questions[0].options.map((o) => o.figure)).toEqual(q.options.map((o) => o.figure));
    }
  });
  it('refuses properties or values the motif does not have', () => {
    const q = makeWith(by('hair-series'), 'mudah', seeded(1));
    const bads: Record<string, number>[] = [
      { dir: 0, sense: 0, n: 99, tip: 0 },
      { dir: 0, sense: 0, n: 3 },
      { dir: 10, sense: 0, n: 3, tip: 0 },
      { dir: 0, sense: 0, n: 3, tip: 0, extra: 1 },
    ];
    for (const v of bads) {
      const bad = { ...q, options: q.options.map((o, i) => (i ? o : { ...o, figure: cell('rambut', v) })) };
      expect(() => parseShared(JSON.parse(JSON.stringify(file(bad))))).toThrow(/figure/);
    }
  });
});
