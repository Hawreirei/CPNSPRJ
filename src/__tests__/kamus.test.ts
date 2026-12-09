import { beforeAll, describe, expect, it } from 'vitest';
import { KAMUS_TIU } from '../data/kamusTiu';
import { LEGACY_TOPICS, TOPICS } from '../domain/blueprint';
import { hasKamus, KAMUS_LOGIC, KAMUS_TOPICS, type KamusEntry } from '../domain/kamus';
import { approxEqual, evaluateExpression, loadMath } from '../domain/numeric';

beforeAll(loadMath);

/** Every text of an entry that may hold $...$ math. */
const texts = (e: KamusEntry) => [e.formula, e.note ?? '', e.keterangan ?? '', e.example.question, e.example.solution, ...(e.pola ?? []).flatMap((p) => [...p.premis, p.jadi])];

describe('Kamus Rumus TIU (#47)', () => {
  it('every example with arithmetic gives its stated answer, recomputed with mathjs', () => {
    const numeric = KAMUS_TIU.filter((e) => e.example.expression !== undefined);
    expect(numeric.length).toBeGreaterThanOrEqual(15);
    for (const e of numeric) {
      const v = evaluateExpression(e.example.expression!);
      expect(v, e.id).not.toBeNull();
      expect(approxEqual(v!, e.example.answer!), `${e.id}: ${e.example.expression} = ${v}, tertulis ${e.example.answer}`).toBe(true);
    }
  });

  it('logic entries have no arithmetic, and every other entry has an answer', () => {
    for (const e of KAMUS_TIU) {
      if (KAMUS_LOGIC.has(e.topic)) expect(e.example.expression, e.id).toBeUndefined();
      else expect(typeof e.example.answer, e.id).toBe('number');
    }
  });

  it('covers each of its topics, which are TIU topics of the syllabus, with unique ids and balanced math', () => {
    expect(new Set(KAMUS_TIU.map((e) => e.id)).size).toBe(KAMUS_TIU.length);
    for (const t of KAMUS_TOPICS) {
      // A topic the newest grid dropped keeps its entries, for the questions already in the bank.
      expect([...TOPICS.TIU, ...Object.keys(LEGACY_TOPICS.TIU ?? {})], t).toContain(t);
      expect(KAMUS_TIU.filter((e) => e.topic === t).length, t).toBeGreaterThanOrEqual(3);
    }
    for (const e of KAMUS_TIU) {
      for (const text of texts(e)) expect((text.match(/\$/g) ?? []).length % 2, `${e.id}: ${text}`).toBe(0);
    }
  });

  it('gives a formula board, a reasoning pattern or a series to most entries, never the example own numbers', () => {
    const drawn = KAMUS_TIU.filter((e) => e.rumus || e.pola || e.deret);
    expect(drawn.length).toBeGreaterThanOrEqual(30);
    for (const e of KAMUS_TIU) {
      // The example's answer is hidden until asked for, so the board must not show it.
      if (e.deret) expect(e.example.question.startsWith(e.deret.suku.slice(0, 3).join(', ')), e.id).toBe(false);
      if (e.deret?.selisih) e.deret.selisih.forEach((row, i) => expect(row.length, e.id).toBe(e.deret!.suku.length - 1 - i));
      for (const r of e.rumus ?? []) expect(r.tex, e.id).not.toContain('$');
    }
  });

  it('links only TIU explanations of those topics', () => {
    expect(hasKamus('TIU', 'Deret Angka')).toBe(true);
    expect(hasKamus('TIU', 'Sinonim')).toBe(false);
    expect(hasKamus('TWK', 'Deret Angka')).toBe(false);
  });
});

describe('Kamus formulas are valid TeX', () => {
  it('every $...$ part renders with KaTeX without an error', async () => {
    const katex = (await import('katex')).default;
    const { splitMath } = await import('../lib/richText');
    for (const e of KAMUS_TIU) {
      for (const r of e.rumus ?? []) expect(() => katex.renderToString(r.tex, { throwOnError: true }), `${e.id}: ${r.tex}`).not.toThrow();
      for (const text of texts(e)) {
        for (const p of splitMath(text).filter((x) => x.math)) expect(() => katex.renderToString(p.text, { throwOnError: true }), `${e.id}: ${p.text}`).not.toThrow();
      }
    }
  });
});
