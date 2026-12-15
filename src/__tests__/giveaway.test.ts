import { beforeAll, describe, expect, it } from 'vitest';
import { loadMath } from '../domain/numeric';
import { buildMultiPrompt, buildPrompt, buildRepairPrompt, GRADED_OPTION_RULES, KEYED_OPTION_RULES, TIU_DISTRACTORS } from '../domain/prompts';
import type { OptionLabel, Question } from '../domain/types';
import { checkGiveaway, validateQuestion } from '../domain/validators';
import { needsAutoRepair, needsRepair, onlyGiveaway } from '../engine/repair';

beforeAll(() => loadMath());

const LABELS: OptionLabel[] = ['A', 'B', 'C', 'D', 'E'];

/** A TKP question whose options are `texts`, scored 5..1 in that order. */
function tkp(texts: string[], partial: Partial<Question> = {}): Question {
  return {
    id: 'q',
    subtest: 'TKP',
    topic: 'Pelayanan Publik',
    difficulty: 'sedang',
    stem: 'Seorang warga datang menjelang loket tutup dengan berkas yang belum lengkap. Anda ….',
    options: texts.map((text, i) => ({ label: LABELS[i], text, score: 5 - i })),
    explanation: 'Skor 5 memberi kepastian kepada warga.',
    flags: [],
    locked: false,
    starred: false,
    hash: 'x',
    source: 'ai',
    createdAt: 0,
    updatedAt: 0,
    ...partial,
  };
}

/** A TWK question with the key at A. */
function twk(texts: string[], partial: Partial<Question> = {}): Question {
  return {
    ...tkp(texts),
    subtest: 'TWK',
    topic: 'Integritas',
    reference: 'UU Tipikor',
    options: texts.map((text, i) => ({ label: LABELS[i], text, score: i === 0 ? 5 : 0 })),
    answer: 'A',
    ...partial,
  };
}

const OBVIOUS = [
  'Menjelaskan dengan sabar berkas yang kurang, membantu memeriksa apa yang bisa diproses hari itu, dan memberi daftar tertulis kekurangannya',
  'Menjelaskan berkas yang kurang dan memintanya datang lagi besok',
  'Meminta rekan lain yang melayani karena jam kerja Anda hampir selesai',
  'Menyuruhnya kembali besok karena loket akan tutup',
  'Menolak karena berkas tidak lengkap dan sudah menjelang tutup',
];
const BALANCED = [
  'Memproses bagian yang bisa diselesaikan hari ini dan memberinya daftar tertulis berkas yang masih kurang',
  'Menjelaskan dengan rinci berkas yang masih kurang lalu memintanya kembali besok pagi agar dilayani lebih awal',
  'Meminta rekan yang bertugas sampai sore untuk melayaninya karena jam kerja Anda hampir berakhir',
  'Mencatat namanya agar besok ia bisa langsung dilayani tanpa perlu mengambil nomor antrean lagi',
  'Menyampaikan dengan sopan bahwa berkas harus lengkap dan loket akan tutup, lalu menutup layanan',
];

describe('an answer that gives itself away by its length', () => {
  it('flags a best TKP option much longer than the others', () => {
    const f = checkGiveaway(tkp(OBVIOUS));
    expect(f).toHaveLength(1);
    expect(f[0]).toMatchObject({ kind: 'option-giveaway', severity: 'warn' });
    expect(f[0].message).toContain('Jawaban terbaik jauh lebih panjang');
    // And it reaches the question's flags.
    expect(validateQuestion(tkp(OBVIOUS)).flags.map((x) => x.kind)).toContain('option-giveaway');
  });

  it('passes options of similar length, even when the best one is a little longer', () => {
    expect(checkGiveaway(tkp(BALANCED))).toEqual([]);
    const slightlyLonger = [`${BALANCED[0]} itu`, ...BALANCED.slice(1)];
    expect(checkGiveaway(tkp(slightlyLonger))).toEqual([]);
  });

  it('flags a keyed answer the same way, with its own wording', () => {
    const f = checkGiveaway(
      twk([
        'menolak dengan santun, menjelaskan aturannya, lalu menyusun laporan perjalanan dinas sesuai kenyataan yang sebenarnya',
        'menuruti perintah atasan',
        'menuruti, tetapi uangnya disumbangkan',
        'menolak lalu menyebarkannya',
        'meminta rekan lain membuatnya',
      ]),
    );
    expect(f[0]?.message).toContain('Jawaban benar jauh lebih panjang');
  });

  it('leaves short answers, numbers, P and Q relations, pictures, imports and drawn questions alone', () => {
    // Names and short terms: a few letters' difference says nothing.
    expect(checkGiveaway(twk(['Radjiman Wedyodiningrat', 'Soekarno', 'Mohammad Hatta', 'Soepomo', 'Muhammad Yamin']))).toEqual([]);
    expect(checkGiveaway(twk(['1.250.000.000', '12', '125', '1.250', '125.000'], { subtest: 'TIU', topic: 'Aritmetika' }))).toEqual([]);
    expect(checkGiveaway(twk(['Hubungan P dan Q tidak dapat ditentukan', 'P > Q', 'P < Q', 'P = Q', 'P = 2Q'], { subtest: 'TIU', topic: 'Perbandingan Kuantitatif' }))).toEqual([]);
    expect(checkGiveaway(tkp(OBVIOUS, { source: 'import' }))).toEqual([]);
    expect(checkGiveaway(tkp(OBVIOUS, { source: 'procedural' }))).toEqual([]);
    const pictured = tkp(OBVIOUS);
    pictured.options[1] = { ...pictured.options[1], figure: { kind: 'shape' } as never };
    expect(checkGiveaway(pictured)).toEqual([]);
  });

  it('is fixed by the AI right after generation, after questions whose key is in doubt', () => {
    const q = validateQuestion(tkp(OBVIOUS));
    expect(needsAutoRepair(q)).toBe(true);
    expect(needsRepair(q)).toBe(true);
    expect(onlyGiveaway(q)).toBe(true);
    const both = { ...q, flags: [...q.flags, { kind: 'explanation-mismatch' as const, severity: 'warn' as const, message: '' }] };
    expect(onlyGiveaway(both)).toBe(false);
    // A hand-written question is flagged for its author, never rewritten by the AI.
    expect(needsRepair(validateQuestion(tkp(OBVIOUS, { source: 'manual' })))).toBe(false);
  });
});

describe('prompts ask for options that leave the learner in doubt', () => {
  it('gives TKP the graded rules and both keyed sub-tests the keyed rules', () => {
    const t = buildPrompt({ subtest: 'TKP', items: [{ topic: 'Pelayanan Publik', difficulty: 'sedang' }] });
    expect(t).toContain(GRADED_OPTION_RULES);
    expect(t).toContain('skor 5 dan skor 4 harus sama-sama tampak benar');
    expect(t).not.toContain(KEYED_OPTION_RULES);
    expect(buildPrompt({ subtest: 'TWK', items: [{ topic: 'Integritas', difficulty: 'sedang' }] })).toContain(KEYED_OPTION_RULES);
    const tiu = buildPrompt({ subtest: 'TIU', items: [{ topic: 'Aritmetika', difficulty: 'sedang' }] });
    expect(tiu).toContain(KEYED_OPTION_RULES);
    expect(tiu).toContain(TIU_DISTRACTORS);
    expect(tiu).toContain('hasil SATU kesalahan yang khas');
    expect(buildMultiPrompt([{ subtest: 'TKP', items: [{ topic: 'Profesionalisme', difficulty: 'mudah' }] }])).toContain(GRADED_OPTION_RULES);
  });

  it('says the best option must not be the longest', () => {
    expect(GRADED_OPTION_RULES).toContain('TIDAK BOLEH menjadi yang paling panjang');
    expect(KEYED_OPTION_RULES).toContain('TIDAK BOLEH selalu yang paling panjang');
  });

  it('tells the repair request how to fix an answer that gives itself away', () => {
    const q = validateQuestion(tkp(OBVIOUS));
    const p = buildRepairPrompt('TKP', [q]);
    expect(p).toContain('jauh lebih panjang');
    expect(p).toContain('tulis ulang kelima opsi agar setara panjang');
  });
});
