import { beforeAll, describe, expect, it } from 'vitest';
import { MATERI_SKD } from '../data/materiSkd';
import { STRATEGI_TIU, TRIK_TIU } from '../data/trikTiu';
import { PROCEDURAL_TOPICS, TOPIC_WEIGHTS, TOPICS } from '../domain/blueprint';
import { FIGURAL_RECIPES } from '../domain/figuralNames';
import { approxEqual, evaluateExpression, loadMath } from '../domain/numeric';
import { cobaQuestion, hasTrik, TEMPO, TEMPO_DETIK, targetSeconds, TRIK_GROUPS, TRIK_TOPICS, trikPath } from '../domain/trik';
import { validateQuestion } from '../domain/validators';

beforeAll(loadMath);

/** Every text of a topic that may hold $...$ math or **bold**. */
const texts = (t: (typeof TRIK_TIU)[number]) => [
  t.kenali.teks,
  ...t.urutan,
  ...t.jebakan,
  ...t.trik.flatMap((k) => [k.inti, k.biasa?.langkah ?? '', k.cepat?.langkah ?? '']),
  ...(t.coba ? [t.coba.stem, t.coba.explanation, ...t.coba.options] : []),
];

describe('Tips & Trik TIU', () => {
  it('covers every TIU topic of the newest grid once, in the groups and order of the page', () => {
    expect(TRIK_TIU.map((t) => t.topic)).toEqual(TRIK_TOPICS);
    expect([...TRIK_TOPICS].sort()).toEqual([...TOPICS.TIU].sort());
    expect(TRIK_GROUPS.map(([g]) => g)).toEqual(['Verbal', 'Numerik', 'Figural']);
    for (const t of TRIK_TOPICS) {
      expect(TEMPO[t], t).toBeDefined();
      expect(hasTrik('TIU', t), t).toBe(true);
    }
    expect(hasTrik('TWK', 'Silogisme')).toBe(false);
    expect(hasTrik('TIU', 'Sinonim')).toBe(false);
    expect(trikPath('Pekerjaan & Kran')).toBe('/trik?topik=Pekerjaan%20%26%20Kran');
  });

  it('names each topic under the sub-material Kisi-kisi SKD trains it in', () => {
    for (const t of TRIK_TIU) {
      const m = MATERI_SKD.find((x) => x.subtest === 'TIU' && x.topics.includes(t.topic));
      expect(m?.name, t.topic).toBe(t.materi);
    }
  });

  it('gives every topic a way to recognise it, an order of work, at least three tricks and its traps', () => {
    const ids = TRIK_TIU.flatMap((t) => t.trik.map((k) => k.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(60);
    for (const t of TRIK_TIU) {
      expect(t.kenali.teks.length, t.topic).toBeGreaterThan(40);
      expect(t.kenali.frasa.length, t.topic).toBeGreaterThan(0);
      expect(t.urutan.length, t.topic).toBeGreaterThanOrEqual(3);
      expect(t.trik.length, t.topic).toBeGreaterThanOrEqual(3);
      expect(t.jebakan.length, t.topic).toBeGreaterThan(0);
      for (const k of t.trik) {
        expect(k.inti.length, k.id).toBeGreaterThan(40);
        // A trick shown against the usual way saves time.
        if (k.biasa) expect(k.cepat && k.cepat.detik < k.biasa.detik, k.id).toBe(true);
      }
      for (const s of texts(t)) {
        expect((s.match(/\$/g) ?? []).length % 2, `${t.topic}: ${s}`).toBe(0);
        expect((s.match(/\*\*/g) ?? []).length % 2, `${t.topic}: ${s}`).toBe(0);
      }
    }
  });

  it("every trick's arithmetic gives its stated answer, recomputed with mathjs", () => {
    const checks = TRIK_TIU.flatMap((t) => t.trik.flatMap((k) => (k.check ?? []).map((c) => ({ id: k.id, ...c }))));
    expect(checks.length).toBeGreaterThanOrEqual(30);
    for (const c of checks) {
      const v = evaluateExpression(c.expression);
      expect(v, c.id).not.toBeNull();
      expect(approxEqual(v!, c.answer), `${c.id}: ${c.expression} = ${v}, tertulis ${c.answer}`).toBe(true);
    }
  });

  it('has a hand-written question to try for every type the app does not draw itself, and none for the ones it does', () => {
    for (const t of TRIK_TIU) expect(!!t.coba, t.topic).toBe(!PROCEDURAL_TOPICS.has(t.topic));
  });

  it('passes every try-it question through the validators AI questions get, with no flag and its key kept', () => {
    for (const t of TRIK_TIU) {
      const q = cobaQuestion(t);
      if (!q) continue;
      expect(new Set(q.options.map((o) => o.text)).size, t.topic).toBe(5);
      expect(q.explanation.startsWith(`Jawaban: ${q.answer}.`), t.topic).toBe(true);
      const v = validateQuestion(q);
      expect(v.answer, t.topic).toBe(q.answer);
      expect(
        v.flags.map((f) => f.message),
        t.topic,
      ).toEqual([]);
    }
    // The key is not always in the same place.
    expect(new Set(TRIK_TIU.flatMap((t) => (t.coba ? [t.coba.answer] : []))).size).toBeGreaterThanOrEqual(4);
  });

  it('links the picture and table types to Lab Pola recipes of the same topic', () => {
    for (const t of TRIK_TIU) {
      for (const id of t.lab ?? []) expect(FIGURAL_RECIPES[id]?.topic, `${t.topic}: ${id}`).toBe(t.topic);
      if (t.topic.endsWith('Figural')) expect(t.lab?.length, t.topic).toBeGreaterThan(0);
    }
  });

  it("keeps a full set's TIU within 40 minutes at the targets, the share Strategi umum suggests", () => {
    const seconds = TRIK_TOPICS.reduce((s, t) => s + TOPIC_WEIGHTS.TIU[t] * targetSeconds(t)!, 0);
    expect(seconds).toBeLessThanOrEqual(40 * 60);
    expect(seconds).toBeGreaterThan(30 * 60);
    expect(Object.values(TEMPO_DETIK)).toEqual([35, 70, 120]);
    expect(STRATEGI_TIU.lintasan).toHaveLength(3);
    expect(STRATEGI_TIU.jurus).toHaveLength(5);
  });

  it('is linked from every TIU sub-material of Kisi-kisi SKD, at one of its topics', () => {
    for (const m of MATERI_SKD.filter((x) => x.subtest === 'TIU')) {
      expect(m.links?.trik, m.id).toBeTruthy();
      expect(m.topics, m.id).toContain(m.links!.trik);
    }
  });
});
