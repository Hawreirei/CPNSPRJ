import { beforeAll, describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, EQUAL_PAIRS, NEAREST_VALUE, NUMERIC_TOPICS, TOPICS, buildPreset } from '../domain/blueprint';
import { loadMath, parseNumeric } from '../domain/numeric';
import { buildMultiPrompt, buildPrompt } from '../domain/prompts';
import { QUESTION_MODELS, modelGuide, modelsOf, withModels } from '../domain/questionModels';
import type { BatchItem, OptionLabel, Question } from '../domain/types';
import { checkGiveaway, equationHolds, validateQuestion } from '../domain/validators';
import { chunkItems, planBatches } from '../engine/plan';

beforeAll(() => loadMath());

const NEW_TOPICS = [EQUAL_PAIRS, NEAREST_VALUE, 'Selisih Kuadrat & Aljabar', 'Pekerjaan & Kran'];

describe('the TIU models of recent papers are made', () => {
  it('has a topic for each, checked with mathjs', () => {
    for (const t of NEW_TOPICS) {
      expect(TOPICS.TIU, t).toContain(t);
      expect(NUMERIC_TOPICS.has(t), t).toBe(true);
    }
  });

  it('puts every new topic in a full SKD set', () => {
    const topics = planBatches(buildPreset('full', DEFAULT_SETTINGS), 30).flatMap((b) => b.items.map((i) => i.topic));
    for (const t of NEW_TOPICS) expect(topics, t).toContain(t);
  });

  it('only gives models to topics of the syllabus, with unique names', () => {
    for (const s of ['TWK', 'TIU'] as const) {
      for (const [topic, models] of Object.entries(QUESTION_MODELS[s] ?? {})) {
        expect(TOPICS[s], topic).toContain(topic);
        expect(new Set(models.map((m) => m.name)).size, topic).toBe(models.length);
      }
    }
    expect(modelsOf('TIU', 'Pekerjaan & Kran').map((m) => m.name)).toContain('kran pengisi dan saluran buang');
    expect(modelsOf('TWK', 'Pancasila')).toEqual([]);
  });
});

describe('the models follow the reference table', () => {
  const names = (topic: string) => modelsOf('TIU', topic).map((m) => m.name);

  it('has the forms of the table for each of its topics, and no others', () => {
    expect(names(NEAREST_VALUE)).toEqual(['pecahan a × b per c, penyebut dua digit', 'pecahan a × b per c, penyebut satu digit']);
    expect(names('Selisih Kuadrat & Aljabar')).toEqual(['a² − (a − 1)(a + 1)', 'selisih dua kuadrat dalam kurung']);
    expect(names('Pekerjaan & Kran')).toEqual(['kerja bersama', 'kerja bergantian', 'kran pengisi dan saluran buang']);
    expect(names(EQUAL_PAIRS)).toEqual([
      'operasi setara pecahan, desimal, dan persen',
      'perkalian bersilang a × b = c × d',
      'pembagian bersilang a ÷ b = c ÷ d',
      'susunan lain dengan jumlah sama',
    ]);
    // Two or three premises, as the grid says.
    expect(names('Silogisme')).toEqual(['semua dan sebagian', 'individu dan negasi', 'semua dan sebagian tidak', 'tiga premis berantai']);
    expect(names('Soal Cerita')).toEqual(['optimasi biaya', 'soal tabel', 'perbandingan senilai dan berbalik nilai', 'diskon bertingkat', 'untung dan rugi']);
    expect(names('Perbandingan Kuantitatif')).toEqual(['hubungan X dan Y', 'kecukupan data']);
  });

  it('gives examples whose keys are right', () => {
    const near = (expr: string, key: number, others: number[]) => {
      const v = Number(parseNumeric(expr));
      for (const o of others) expect(Math.abs(v - key), `${expr} → ${key}, not ${o}`).toBeLessThan(Math.abs(v - o));
    };
    near('717 × 32 : 38', 600, [500, 700]);
    near('191 × 51 : 19', 500, [400, 600]);
    near('249 × 26 : 29', 200, [100, 300]);
    near('309 × 24 : 9', 800, [700, 900]);
    expect(parseNumeric('(234 − 13)² − (161 + 59)²')).toBe(441);
    expect(parseNumeric('65432² − 65431 × 65433')).toBe(1);
    expect(equationHolds('26 × 36 = 24 × 39')).toBe(true);
    expect(1 / (1 / 6 + 1 / 3)).toBeCloseTo(2);
    expect(1 / (1 / 6 - 1 / 12)).toBeCloseTo(12);
    expect((2 * 60 * 40) / (60 + 40)).toBe(48);
  });

  it('puts a model before the general rules when they disagree', () => {
    const p = buildPrompt({ subtest: 'TIU', items: [{ topic: NEAREST_VALUE, difficulty: 'sedang', model: 'pecahan a × b per c, penyebut dua digit' }] });
    expect(p).toContain('model inilah yang berlaku');
    expect(p).toContain('TANPA cerita: "Nilai yang paling mendekati $\\dfrac{717 \\times 32}{38}$');
  });

  it('writes the division of a nearest value as a fraction', () => {
    const p = buildPrompt({ subtest: 'TIU', items: [{ topic: NEAREST_VALUE, difficulty: 'sedang', model: 'pecahan a × b per c, penyebut satu digit' }] });
    expect(p).toContain('Pembagian WAJIB ditulis sebagai pecahan LaTeX bersusun');
    // No division sign is left in the model's own words.
    for (const m of modelsOf('TIU', NEAREST_VALUE)) expect(m.form, m.name).not.toMatch(/\d : \d|÷/);
    // The checks read such a fraction, from the stem or an option.
    expect(parseNumeric('$\\dfrac{717 \\times 32}{38}$')).toBeCloseTo(603.789, 3);
    expect(parseNumeric('\\frac{309 \\times 24}{9}')).toBe(824);
  });
});

describe('models take turns within a topic', () => {
  const item = (topic: string): BatchItem => ({ topic, difficulty: 'sedang' });

  it('gives each question of a topic the next model, from a random start', () => {
    const models = modelsOf('TIU', 'Pekerjaan & Kran').map((m) => m.name);
    const out = withModels('TIU', [item('Pekerjaan & Kran'), item('Aritmetika'), item('Pekerjaan & Kran'), item('Pekerjaan & Kran')], () => 0.5);
    const start = Math.floor(0.5 * models.length);
    expect(out.filter((i) => i.topic === 'Pekerjaan & Kran').map((i) => i.model)).toEqual([0, 1, 2].map((k) => models[(start + k) % models.length]));
    // Topics without models are left as they are.
    expect(out[1]).toEqual(item('Aritmetika'));
    // A model already chosen stays.
    expect(withModels('TIU', [{ ...item('Silogisme'), model: 'tidak ada' }])[0].model).toBe('tidak ada');
  });

  it('assigns models when a set is planned, but not to variants of an existing question', () => {
    const planned = chunkItems('TIU', [item('Pekerjaan & Kran'), item('Silogisme')], 30);
    expect(planned[0].items.every((i) => i.model)).toBe(true);
    const variant = chunkItems('TIU', [item('Silogisme')], 30, ['q1']);
    expect(variant[0].items[0].model).toBeUndefined();
  });

  it('names the model of each question and describes it in the request', () => {
    const items: BatchItem[] = [
      { topic: 'Pekerjaan & Kran', difficulty: 'sedang', model: 'kran pengisi dan saluran buang' },
      { topic: 'Aritmetika', difficulty: 'mudah' },
    ];
    const p = buildPrompt({ subtest: 'TIU', items });
    expect(p).toContain('1. topik "Pekerjaan & Kran", model "kran pengisi dan saluran buang", kesulitan');
    expect(p).toContain('2. topik "Aritmetika", kesulitan');
    expect(p).toContain('total pekerjaan = KPK waktu');
    expect(buildMultiPrompt([{ subtest: 'TIU', items }])).toContain('Model soal yang diminta');
    expect(modelGuide('TIU', [{ topic: 'Aritmetika', difficulty: 'mudah' }])).toBe('');
  });

  it('keeps equal pairs and nearest value out of the "expression = answer" rule', () => {
    const p = buildPrompt({
      subtest: 'TIU',
      items: [EQUAL_PAIRS, NEAREST_VALUE, 'Aritmetika'].map((topic) => ({ topic, difficulty: 'sedang' as const })),
    });
    expect(p).toContain('Untuk soal bertopik numerik (Aritmetika)');
    expect(p).toContain('hitungan PERSIS soal itu');
    expect(p).toContain('"mathExpression" dikosongkan');
  });
});

describe('checking the new forms', () => {
  const mk = (topic: string, texts: string[], answer: OptionLabel, extra: Partial<Question> = {}): Question => ({
    id: 'q',
    subtest: 'TIU',
    topic,
    difficulty: 'sedang',
    stem: 'Soal',
    options: texts.map((text, i) => ({ label: 'ABCDE'[i] as OptionLabel, text, score: 'ABCDE'[i] === answer ? 5 : 0 })),
    answer,
    explanation: '',
    flags: [],
    locked: false,
    starred: false,
    hash: 'x',
    source: 'ai',
    createdAt: 0,
    updatedAt: 0,
    ...extra,
  });

  it('reads division by a colon, squares and the minus sign', () => {
    expect(parseNumeric('717 × 32 : 38')).toBeCloseTo(603.789, 3);
    expect(parseNumeric('65432² − 65431 × 65433')).toBe(1);
    // A time stays a time.
    expect(parseNumeric('08:30')).toBeNull();
  });

  it('reads equations as true or false', () => {
    expect(equationHolds('26 × 36 = 24 × 39')).toBe(true);
    expect(equationHolds('84 ÷ 12 = 42 : 7')).toBe(false);
    expect(equationHolds('84 ÷ 12 = 42 : 6')).toBe(true);
    expect(equationHolds('84 ÷ 12 = 42 ÷ 6')).toBe(true);
    expect(equationHolds('P = Q')).toBeUndefined();
    expect(equationHolds('936')).toBeUndefined();
  });

  const pairs = ['26 × 36 = 24 × 38', '18 × 54 = 27 × 35', '26 × 36 = 24 × 39', '28 × 15 = 14 × 31', '42 × 12 = 21 × 25'];

  it('keeps the key of the one true equation, without an expression', () => {
    expect(validateQuestion(mk(EQUAL_PAIRS, pairs, 'C')).flags).toEqual([]);
  });

  it('corrects a key that is not the true equation, and flags two true ones', () => {
    const v = validateQuestion(mk(EQUAL_PAIRS, pairs, 'A'));
    expect(v.answer).toBe('C');
    expect(v.flags[0]).toMatchObject({ kind: 'math-corrected' });
    expect(v.flags[0].message).toContain('hanya persamaan opsi C yang benar');
    const two = validateQuestion(mk(EQUAL_PAIRS, [...pairs.slice(0, 4), '42 × 12 = 21 × 24'], 'C'));
    expect(two.flags.map((f) => f.message)).toContain('Lebih dari satu persamaan di pilihan jawaban yang benar.');
  });

  it('checks equal pairs of mixed fractions, decimals and percents joined by "dan"', () => {
    expect(parseNumeric('30% + 7/25')).toBeCloseTo(0.58);
    expect(parseNumeric('85% − 1/4')).toBeCloseTo(0.6);
    expect(parseNumeric('25%')).toBeCloseTo(0.25);
    expect(equationHolds('0,475 + 1/8 dan 85% − 1/4', true)).toBe(true);
    expect(equationHolds('30% + 7/25 dan 0,75 − 0,15', true)).toBe(false);
    // Outside equal pairs, "dan" is just a word.
    expect(equationHolds('12 dan 18')).toBeUndefined();
    const options = ['30% + 7/25 dan 0,75 − 0,15', '0,475 + 1/8 dan 85% − 1/4', '1/5 + 0,3 dan 45% + 1/10', '0,8 − 15% dan 3/5 + 0,1', '2/5 + 12% dan 0,65 − 0,1'];
    expect(validateQuestion(mk(EQUAL_PAIRS, options, 'B')).flags).toEqual([]);
    const wrong = validateQuestion(mk(EQUAL_PAIRS, options, 'A'));
    expect(wrong.answer).toBe('B');
  });

  it('checks products against the quantity in the stem', () => {
    const q = mk(EQUAL_PAIRS, ['24 × 38', '18 × 54', '24 × 39', '28 × 34', '12 × 76'], 'C', { mathExpression: '26 * 36' });
    expect(validateQuestion(q).flags).toEqual([]);
  });

  it('takes the option nearest to the exact value as the key of an estimation', () => {
    const q = mk(NEAREST_VALUE, ['500', '550', '600', '700', '800'], 'C', { mathExpression: '717 * 32 / 38' });
    expect(validateQuestion(q).flags).toEqual([]);
    const wrong = validateQuestion({ ...q, answer: 'B', options: q.options.map((o) => ({ ...o, score: o.label === 'B' ? 5 : 0 })) });
    expect(wrong.answer).toBe('C');
    expect(wrong.flags[0].message).toContain('paling dekat opsi C');
    // Also by the wording of the stem, in another topic.
    expect(validateQuestion({ ...q, topic: 'Aritmetika', stem: 'Nilai yang paling mendekati 717 × 32 : 38 adalah …' }).flags).toEqual([]);
    // Two options equally near cannot both be right.
    const tie = validateQuestion(mk(NEAREST_VALUE, ['595', '600', '610', '700', '800'], 'B', { mathExpression: '605' }));
    expect(tie.flags.some((f) => f.severity === 'warn' && f.message.includes('sama dekatnya'))).toBe(true);
  });

  it('checks a difference of squares by its direct value', () => {
    const q = mk('Selisih Kuadrat & Aljabar', ['0', '1', '2', '65432', '130865'], 'B', { mathExpression: '65432^2 - 65431 * 65433' });
    expect(validateQuestion(q).flags).toEqual([]);
  });

  it('never counts equations as an answer that gives itself away', () => {
    expect(checkGiveaway(mk(EQUAL_PAIRS, ['260 × 3.600 = 2.400 × 390', '18 × 54 = 27 × 35', '1 = 2', '3 = 4', '5 = 6'], 'A'))).toEqual([]);
  });
});
