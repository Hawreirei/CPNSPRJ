import { beforeAll, describe, expect, it } from 'vitest';
import { checkDistractors } from '../domain/distractors';
import { loadMath } from '../domain/numeric';
import {
  buildMultiPrompt,
  buildPassagePrompt,
  buildPrompt,
  buildRepairPrompt,
  buildRewritePrompt,
  GRADED_OPTION_RULES,
  KEYED_OPTION_RULES,
  REWRITE_DEFAULT,
  TWK_DISTRACTORS,
} from '../domain/prompts';
import { parseAiQuestions } from '../domain/schemas';
import type { OptionLabel, Question, Subtest } from '../domain/types';
import { validateQuestion } from '../domain/validators';
import { needsAutoRepair, onlyGiveaway } from '../engine/repair';

beforeAll(() => loadMath());

const LABELS: OptionLabel[] = ['A', 'B', 'C', 'D', 'E'];

/** A keyed question with the key at `key`, or a graded one scored by `scores`. */
function q(subtest: Subtest, topic: string, texts: string[], key: number | number[] = 1, partial: Partial<Question> = {}): Question {
  const graded = Array.isArray(key);
  return {
    id: 'q',
    subtest,
    topic,
    difficulty: 'sulit',
    stem: 'Soal.',
    options: texts.map((text, i) => ({ label: LABELS[i], text, score: graded ? key[i] : i === key ? 5 : 0 })),
    answer: graded ? undefined : LABELS[key],
    explanation: graded ? 'x' : `Jawaban: ${LABELS[key as number]}.`,
    reference: subtest === 'TWK' ? 'UU 24/2009' : undefined,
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

const kinds = (x: Question) => checkDistractors(x).map((f) => f.kind);

// From Tryout Perdana edition 6: the key was the only option without an escape clause.
const ESCAPE = [
  'boleh, karena menunjukkan kecintaan pemiliknya kepada negara',
  'tidak boleh, karena lambang negara dilarang dipakai sebagai logo usaha',
  'boleh, asalkan warna dan bentuk lambangnya tidak diubah sedikit pun',
  'tidak boleh, kecuali kafe itu berada di lingkungan kantor pemerintah daerah',
  'boleh, asalkan pemiliknya meminta izin kepada pemerintah daerah setempat',
];
// Its rewrite in edition 7: two "tidak boleh" with a wrong reason, one condition only.
const BALANCED = [
  'boleh, karena lambang negara milik seluruh rakyat dan bebas dipakai warga negara',
  'tidak boleh, karena lambang negara dilarang dijadikan logo atau merek usaha',
  'boleh, asalkan bentuk, warna, dan perbandingan ukurannya sesuai aslinya',
  'tidak boleh, karena pemakaian lambang negara di luar kantor pemerintah perlu izin presiden',
  'tidak boleh, karena lambang negara hanya boleh dipasang berdampingan dengan bendera negara',
];

describe('distractors a learner can strike out without the material', () => {
  it('flags a key that is the only option without an escape clause', () => {
    expect(kinds(q('TWK', 'Nasionalisme', ESCAPE))).toEqual(['option-weak']);
    expect(kinds(q('TWK', 'Nasionalisme', BALANCED))).toEqual([]);
  });

  it('flags a key that is the only one free of absolute words, or the only hedged one', () => {
    const absolute = [
      'SMS pengingat membuat semua nasabah membayar cicilan tepat waktu',
      'SMS pengingat terutama membantu nasabah yang biasa terlambat',
      'nasabah yang selalu tepat waktu tidak pernah membaca SMS dari bank',
      'bank sebaiknya menghentikan SMS bagi nasabah yang tepat waktu',
      'nasabah terlambat membayar karena tidak memiliki cukup uang',
    ];
    expect(kinds(q('TIU', 'Penalaran Induktif', absolute))).toEqual(['option-weak']);
    const hedgedOnly = [
      'metode diskusi kelompok selalu meningkatkan nilai siswa',
      'manfaat diskusi kelompok tampaknya bergantung pada mata pelajarannya',
      'matematika tidak dapat diajarkan dengan metode diskusi kelompok',
      'guru matematika di lima sekolah itu kurang menguasai metode diskusi',
      'metode ceramah sebaiknya dihapus dari semua mata pelajaran',
    ];
    expect(checkDistractors(q('TIU', 'Penalaran Induktif', hedgedOnly))[0].message).toContain('pelunak');
    const hedgedToo = [
      'diskusi kelompok cenderung meningkatkan nilai di mata pelajaran mana pun',
      'manfaat diskusi kelompok tampaknya bergantung pada mata pelajarannya',
      'nilai matematika kemungkinan turun bila diskusi kelompok terus dipakai',
      'kenaikan nilai IPS terutama disebabkan materi IPS yang lebih mudah dipahami',
      'metode ceramah tampaknya sama efektifnya dengan diskusi kelompok untuk IPS',
    ];
    expect(kinds(q('TIU', 'Penalaran Induktif', hedgedToo))).toEqual([]);
  });

  it('leaves syllogisms alone, whose options differ by quantifier on purpose', () => {
    const syllogism = [
      'Semua pegawai bagian umum tidak mendapat tunjangan penuh.',
      'Sebagian pegawai bagian umum tidak mendapat tunjangan penuh.',
      'Semua pegawai yang tidak terlambat mendapat tunjangan penuh.',
      'Semua pegawai yang mendapat tunjangan penuh hadir tepat waktu.',
      'Tidak dapat ditarik kesimpulan.',
    ];
    expect(kinds(q('TIU', 'Silogisme', syllogism))).toEqual([]);
  });

  it('flags a key whose verdict is the odd one out', () => {
    const odd = [
      'boleh, karena hiburan rakyat termasuk cara memeriahkan kemerdekaan',
      'dilarang, karena lirik jenaka merendahkan kehormatan lagu kebangsaan',
      'boleh, karena tidak disiarkan melalui media massa nasional',
      'boleh, karena dinyanyikan oleh warga dalam acara kampung',
      'boleh, karena nada dan iramanya tetap dipertahankan',
    ];
    expect(kinds(q('TWK', 'Nasionalisme', odd))).toEqual(['option-weak']);
  });

  it('flags five evenly spaced numbers with the key in the middle', () => {
    expect(kinds(q('TIU', 'Pekerjaan & Kran', ['6 hari', '7 hari', '8 hari', '9 hari', '10 hari'], 2))).toEqual(['option-weak']);
    expect(kinds(q('TIU', 'Pekerjaan & Kran', ['8 hari', '9 hari', '12 hari', '14 hari', '16 hari'], 0))).toEqual([]);
    // Evenly spaced, but the key is not the middle one: guessing the middle loses.
    expect(kinds(q('TIU', 'Aritmetika', ['0,8', '1,0', '1,2', '1,4', '1,6'], 3))).toEqual([]);
  });

  it('flags a TKP option nobody would choose', () => {
    const texts = [
      'Meneruskan keluhan itu ke kanal pengaduan resmi dan memberi tahu warga cara memantaunya',
      'Meneruskan keluhan itu langsung kepada kepala unit yang dikeluhkan',
      'Menyarankan warga menyampaikan sendiri keluhannya melalui kanal resmi',
      'Menyampaikan bahwa keluhan itu bukan urusan unit Anda',
      'Mengabaikan pesan itu karena tidak disampaikan melalui jalur resmi',
    ];
    const f = checkDistractors(q('TKP', 'Pelayanan Publik', texts, [5, 4, 3, 2, 1]));
    expect(f.map((x) => x.kind)).toEqual(['option-weak']);
    expect(f[0].message).toContain('Pilihan E');
    const active = [...texts.slice(0, 4), 'Mencatat keluhan itu sebagai bahan evaluasi pribadi tanpa meneruskannya ke unit terkait'];
    expect(kinds(q('TKP', 'Pelayanan Publik', active, [5, 4, 3, 2, 1]))).toEqual([]);
  });

  it('skips questions the app draws itself and copies from a photo', () => {
    expect(kinds(q('TWK', 'Nasionalisme', ESCAPE, 1, { source: 'import' }))).toEqual([]);
    expect(kinds(q('TIU', 'Aritmetika', ['1', '2', '3', '4', '5'], 2, { source: 'procedural' }))).toEqual([]);
  });

  it('makes the question need a rewrite right after generation, after the ones whose key is in doubt', () => {
    const v = validateQuestion(q('TWK', 'Nasionalisme', ESCAPE));
    expect(v.flags.some((f) => f.kind === 'option-weak' && f.severity === 'warn')).toBe(true);
    expect(needsAutoRepair(v)).toBe(true);
    expect(onlyGiveaway(v)).toBe(true);
    expect(buildRepairPrompt('TWK', [v])).toContain('pengecoh mudah dibuang');
  });
});

describe('prompts design distractors instead of filling them in', () => {
  it('asks for near misses, each from one mistake, and no surface cue to the key', () => {
    expect(KEYED_OPTION_RULES).toContain('Paling sedikit dua pengecoh hampir benar');
    expect(KEYED_OPTION_RULES).toContain('SATU kesalahan nyata');
    expect(KEYED_OPTION_RULES).toContain('asalkan, kecuali, hanya bila');
    expect(KEYED_OPTION_RULES).toContain('polaritas');
    expect(KEYED_OPTION_RULES).toContain('Uji akhir');
  });

  it('gives TWK its own sources of strong distractors', () => {
    const p = buildPrompt({ subtest: 'TWK', items: [{ topic: 'UUD 1945', difficulty: 'sulit' }] });
    expect(p).toContain(TWK_DISTRACTORS);
    expect(p).toContain('keempat pengecoh hampir benar');
  });

  it('asks for the trap of each distractor in every keyed format, and keeps it', () => {
    expect(buildPrompt({ subtest: 'TIU', items: [{ topic: 'Silogisme', difficulty: 'sedang' }] })).toContain('"rationale": "jebakan pengecoh');
    expect(buildMultiPrompt([{ subtest: 'TWK', items: [{ topic: 'Pancasila', difficulty: 'sedang' }] }])).toContain('"rationale": "jebakan pengecoh"');
    const passage = buildPassagePrompt({ items: [{ topic: 'Pemahaman Bacaan', difficulty: 'sulit' }], sizes: [1] });
    expect(passage).toContain('"rationale": "jebakan pengecoh');
    expect(passage).toContain('benar di dunia nyata tetapi tidak dinyatakan');
    const [t] = parseAiQuestions(
      JSON.stringify({
        questions: [
          {
            stem: 'Simpulan yang pasti benar adalah …',
            options: LABELS.map((label, i) => ({ label, text: `Simpulan ${i}`, ...(i ? { rationale: `Jebakan ${i}` } : {}) })),
            answer: 'A',
            explanation: 'Jawaban: A.',
          },
        ],
      }),
      { subtest: 'TIU', items: [{ topic: 'Silogisme', difficulty: 'sedang' }] },
    );
    expect(t.options.map((o) => o.rationale)).toEqual([undefined, 'Jebakan 1', 'Jebakan 2', 'Jebakan 3', 'Jebakan 4']);
  });

  it('forbids TKP options that are passive or rude', () => {
    expect(GRADED_OPTION_RULES).toContain('JANGAN memakai opsi yang berbunyi membiarkan, mengabaikan, diam saja');
  });

  it('strengthens the distractors when a rewrite comes without an instruction', () => {
    expect(buildRewritePrompt(q('TWK', 'Nasionalisme', ESCAPE), '')).toContain(REWRITE_DEFAULT);
  });
});
