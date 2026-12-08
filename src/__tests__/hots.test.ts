import { describe, expect, it } from 'vitest';
import { buildMultiPrompt, buildPassagePrompt, buildPrompt, HOTS_RULES, SYSTEM_PROMPT } from '../domain/prompts';
import type { BatchItem, Difficulty } from '../domain/types';

const items = (topic: string, ...levels: Difficulty[]): BatchItem[] => levels.map((difficulty) => ({ topic, difficulty }));

describe('every generated question is HOTS', () => {
  it('says so in the system prompt of every generation request', () => {
    expect(SYSTEM_PROMPT).toContain(HOTS_RULES);
    expect(HOTS_RULES).toContain('C4 menganalisis, C5 mengevaluasi, atau C6 mencipta');
  });

  it('makes each difficulty a depth of HOTS, the easiest included', () => {
    const p = buildPrompt({ subtest: 'TIU', items: items('Aritmetika', 'mudah', 'sedang', 'sulit') });
    expect(p).toContain('1. topik "Aritmetika", kesulitan HOTS dasar (C4');
    expect(p).toContain('2. topik "Aritmetika", kesulitan HOTS (C4–C5');
    expect(p).toContain('3. topik "Aritmetika", kesulitan HOTS tinggi (C5–C6');
    expect(p).not.toMatch(/satu langkah\)/);
  });

  it('asks TWK for cases, not recall', () => {
    const p = buildPrompt({ subtest: 'TWK', items: items('Pancasila', 'mudah') });
    expect(p).toContain('Jangan menulis soal hafalan langsung');
  });

  it('asks TIU for layered patterns and more than one step', () => {
    const p = buildPrompt({ subtest: 'TIU', items: items('Deret Angka', 'mudah') });
    expect(p).toContain('pola berlapis');
    expect(p).toContain('dua operasi atau lebih');
  });

  it('makes every TKP question a dilemma, not only the hard ones', () => {
    const p = buildPrompt({ subtest: 'TKP', items: items('Pelayanan Publik', 'mudah') });
    expect(p).toContain('SETIAP soal berupa DILEMA');
    expect(buildMultiPrompt([{ subtest: 'TKP', items: items('Pelayanan Publik', 'sedang') }])).toContain('SETIAP soal berupa DILEMA');
  });

  it('asks reading questions that need reasoning about the passage', () => {
    const p = buildPassagePrompt({ items: items('Pemahaman Bacaan', 'mudah', 'mudah'), sizes: [2] });
    expect(p).toContain('Jangan bertanya informasi tersurat');
    expect(p).toContain('kesulitan HOTS dasar');
  });
});
