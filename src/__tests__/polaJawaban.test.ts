import { describe, expect, it } from 'vitest';
import { MATERI_SKD } from '../data/materiSkd';
import { POLA_JAWABAN, POLA_TOPICS } from '../data/polaJawaban';
import { TOPICS } from '../domain/blueprint';

describe('Pola Jawaban TWK & TKP', () => {
  it('covers every TKP aspect and the TWK forms of the grid, each with at least two forms of question', () => {
    expect(POLA_TOPICS.TKP).toEqual(TOPICS.TKP);
    expect(POLA_TOPICS.TWK).toEqual(['Nasionalisme', 'Integritas', 'Bela Negara', 'Bhinneka Tunggal Ika', 'Bahasa Indonesia']);
    for (const s of ['TWK', 'TKP'] as const)
      for (const t of POLA_TOPICS[s]) {
        expect(TOPICS[s], t).toContain(t);
        expect(POLA_JAWABAN.filter((e) => e.subtest === s && e.topic === t).length, t).toBeGreaterThanOrEqual(2);
      }
    const bahasa = POLA_JAWABAN.filter((e) => e.topic === 'Bahasa Indonesia').map((e) => e.title);
    expect(bahasa).toEqual(['Ide pokok paragraf', 'Simpulan bacaan', 'Kalimat efektif']);
  });

  it('gives every entry its traits, traps and a five-option example', () => {
    const ids = POLA_JAWABAN.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of POLA_JAWABAN) {
      expect(e.ciri.length, e.id).toBeGreaterThan(0);
      expect(e.jebakan.length, e.id).toBeGreaterThan(0);
      expect(
        e.example.options.map((o) => o.label),
        e.id,
      ).toEqual(['A', 'B', 'C', 'D', 'E']);
      expect(new Set(e.example.options.map((o) => o.text)).size, e.id).toBe(5);
      expect(e.example.why.length, e.id).toBeGreaterThan(20);
    }
  });

  it('has one right option in TWK, and scores 1 to 5 once each in TKP with the answer scored 5', () => {
    for (const e of POLA_JAWABAN) {
      const scores = e.example.options.map((o) => o.score);
      if (e.subtest === 'TWK')
        expect(
          scores.every((x) => x === undefined),
          e.id,
        ).toBe(true);
      else {
        expect([...scores].sort(), e.id).toEqual([1, 2, 3, 4, 5]);
        expect(e.example.options.find((o) => o.label === e.example.answer)?.score, e.id).toBe(5);
      }
    }
    // The best answer is not always in the same place.
    for (const s of ['TWK', 'TKP'] as const) expect(new Set(POLA_JAWABAN.filter((e) => e.subtest === s).map((e) => e.example.answer)).size, s).toBeGreaterThanOrEqual(4);
  });

  it('cannot be answered by picking the longest option: five options of about the same length, the best never the longest', () => {
    // #user feedback: "pengecoh jawabannya sangat mudah tertebak, pasti yang paling panjang", first about
    // TWK, and the same held for every TKP example (the score-5 option was always the longest).
    for (const e of POLA_JAWABAN) {
      const len = e.example.options.map((o) => o.text.length);
      const key = len[e.example.options.findIndex((o) => o.label === e.example.answer)];
      expect(Math.max(...len) / Math.min(...len), `${e.id}: lengths ${len.join(', ')}`).toBeLessThanOrEqual(1.2);
      expect(key, `${e.id}: the answer is the longest option`).toBeLessThan(Math.max(...len));
      // Every wrong option is named, with its reason, in the explanation.
      for (const o of e.example.options) expect(e.example.why, `${e.id}: option ${o.label}`).toMatch(new RegExp(`\\b${o.label}\\b`));
    }
  });

  it('scores a learner who always picks the longest, or the shortest, TKP option below a blind guess', () => {
    const tkp = POLA_JAWABAN.filter((x) => x.subtest === 'TKP');
    for (const pick of [Math.max, Math.min]) {
      const total = tkp.reduce((n, e) => {
        const len = e.example.options.map((o) => o.text.length);
        return n + (e.example.options[len.indexOf(pick(...len))].score ?? 0);
      }, 0);
      expect(total / tkp.length, pick.name).toBeLessThan(3);
    }
    // The score-5 option is not always at the same letter.
    expect(new Set(tkp.map((e) => e.example.answer)).size).toBe(5);
  });

  it('is linked from every TWK and TKP sub-material of Kisi-kisi SKD, at one of its topics', () => {
    for (const m of MATERI_SKD.filter((x) => x.subtest !== 'TIU')) {
      expect(m.links?.pola, m.id).toBeTruthy();
      expect(POLA_TOPICS[m.subtest as 'TWK' | 'TKP'], m.id).toContain(m.links!.pola);
    }
  });
});
