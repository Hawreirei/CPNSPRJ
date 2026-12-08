import { beforeAll, describe, expect, it } from 'vitest';
import { SEKOLAH_KEDINASAN_2026 } from '../data/kisiSekolahKedinasan2026';
import { BUILTIN_PROFILE, PROCEDURAL_TOPICS, QUANT_COMPARISON, TOPICS } from '../domain/blueprint';
import { topicAim, topicAims } from '../domain/materi';
import { loadMath } from '../domain/numeric';
import { buildMultiPrompt, buildPrompt } from '../domain/prompts';
import type { OptionLabel, Question } from '../domain/types';
import { relationOf, validateQuestion } from '../domain/validators';

beforeAll(() => loadMath());

/** The decree's sub-materials (KepMenPAN-RB 406/2026, Diktum KEDUA), as the app names them. */
const DECREE = SEKOLAH_KEDINASAN_2026.topics;

describe('built-in SKD topics follow the newest decree', () => {
  it('makes every TIU and TKP sub-material of Diktum KEDUA', () => {
    for (const t of DECREE.TIU) expect(TOPICS.TIU).toContain(t.name);
    expect(TOPICS.TKP).toEqual(DECREE.TKP.map((t) => t.name));
    expect(BUILTIN_PROFILE.topics.TKP.map((t) => t.name)).toContain('Anti Radikalisme');
  });

  it('covers every TWK sub-material (bahasa negara is the app’s "Bahasa Indonesia")', () => {
    for (const t of DECREE.TWK) expect(TOPICS.TWK).toContain(t.name === 'Bahasa Negara' ? 'Bahasa Indonesia' : t.name);
  });

  it('no longer makes topics the decree dropped', () => {
    for (const t of ['Sinonim', 'Antonim']) expect(TOPICS.TIU).not.toContain(t);
    for (const t of ['Integritas Diri', 'Semangat Berprestasi', 'Kreativitas & Inovasi', 'Orientasi pada Orang Lain', 'Pengendalian Diri']) expect(TOPICS.TKP).not.toContain(t);
  });

  it('gives the AI an aim for every topic it writes (drawn topics never reach it)', () => {
    for (const s of ['TWK', 'TIU', 'TKP'] as const) {
      for (const t of TOPICS[s].filter((x) => !PROCEDURAL_TOPICS.has(x))) expect(topicAim(s, t), `${s} ${t}`).toBeTruthy();
    }
    expect(topicAim('TWK', 'Bahasa Negara')).toBe(topicAim('TWK', 'Bahasa Indonesia'));
  });
});

describe('prompts carry the aims', () => {
  it('asks for anti-radicalism situations without naming a real group', () => {
    const p = buildPrompt({ subtest: 'TKP', items: [{ topic: 'Anti Radikalisme', difficulty: 'sedang' }] });
    expect(p).toContain('anti radikalisme, kecenderungan bersikap, dan bertindak');
    expect(p).toContain('JANGAN mengaitkan radikalisme dengan agama');
    // Only the topics asked for.
    expect(p).not.toContain('Pelayanan Publik:');
  });

  it('asks TWK for applying values, not only recalling them', () => {
    const p = buildPrompt({ subtest: 'TWK', items: [{ topic: 'Bahasa Indonesia', difficulty: 'sedang' }] });
    expect(p).toContain('SETIAP soal berbentuk studi kasus atau stimulus');
    expect(p).toContain('bahasa persatuan');
  });

  it('asks for P and Q in quantitative comparison, with P - Q as the expression', () => {
    const p = buildPrompt({
      subtest: 'TIU',
      items: [
        { topic: QUANT_COMPARISON, difficulty: 'sedang' },
        { topic: 'Aritmetika', difficulty: 'sedang' },
      ],
    });
    expect(p).toContain('"P > Q", "P < Q", "P = Q"');
    expect(p).toContain('"mathExpression" adalah P - Q');
    // The general numeric rule (expression = the answer's value) names only the other topics.
    expect(p).toContain('Untuk soal bertopik numerik (Aritmetika)');
  });

  it('carries the aims in combined requests too', () => {
    const p = buildMultiPrompt([{ subtest: 'TKP', items: [{ topic: 'Anti Radikalisme', difficulty: 'mudah' }] }]);
    expect(p).toContain('Tujuan dan bentuk soal per topik');
  });

  it('gives the whole grid, and no aim for a figural topic of the app', () => {
    const a = topicAims('TIU', ['Ruang dan Kubus']);
    expect(a).toContain('Kisi-kisi SKD terbaru untuk TIU');
    expect(a).not.toContain('Tujuan dan bentuk soal per topik');
    expect(a).not.toContain('tidak disebut di kisi-kisi');
  });
});

describe('quantitative comparison check (P - Q)', () => {
  const pq = (answer: OptionLabel, mathExpression?: string): Question => ({
    id: 'q',
    subtest: 'TIU',
    topic: QUANT_COMPARISON,
    difficulty: 'sedang',
    stem: 'P = 25% dari 80, Q = 80% dari 25. Hubungan P dan Q yang tepat adalah …',
    options: [
      { label: 'A', text: 'P > Q', score: 0 },
      { label: 'B', text: 'P < Q', score: 0 },
      { label: 'C', text: 'P = Q', score: 0 },
      { label: 'D', text: 'Hubungan P dan Q tidak dapat ditentukan', score: 0 },
      { label: 'E', text: 'P = 2Q', score: 0 },
    ].map((o) => ({ ...o, label: o.label as OptionLabel, score: o.label === answer ? 5 : 0 })),
    answer,
    explanation: '',
    mathExpression,
    flags: [],
    locked: false,
    starred: false,
    hash: 'x',
    source: 'ai',
    createdAt: 0,
    updatedAt: 0,
  });

  it('reads relations', () => {
    expect(relationOf('P > Q')).toBe('>');
    expect(relationOf('$P<Q$')).toBe('<');
    expect(relationOf('Q > P')).toBe('<');
    expect(relationOf('p = q.')).toBe('=');
    expect(relationOf('P = 2Q')).toBeUndefined();
    expect(relationOf('Hubungan P dan Q tidak dapat ditentukan')).toBeUndefined();
  });

  it('keeps a right key', () => {
    expect(validateQuestion(pq('C', '0.25 * 80 - 0.8 * 25')).flags).toEqual([]);
  });

  it('corrects a wrong key from the sign of P - Q', () => {
    const v = validateQuestion(pq('A', '0.25 * 80 - 0.8 * 25'));
    expect(v.answer).toBe('C');
    expect(v.flags[0].kind).toBe('math-corrected');
    expect(v.flags[0].message).toContain('P − Q = 0, jadi P = Q');
  });

  it('leaves "cannot be determined" to the explanation', () => {
    const v = validateQuestion(pq('D'));
    expect(v.answer).toBe('D');
    expect(v.flags.every((f) => f.severity === 'info')).toBe(true);
  });

  it('still checks other numeric questions by value', () => {
    const q = pq('B', '3 + 1');
    const v = validateQuestion({ ...q, topic: 'Aritmetika', options: q.options.map((o, i) => ({ ...o, text: String(i + 3) })) });
    expect(v.answer).toBe('B');
    expect(v.flags).toEqual([]);
  });
});
