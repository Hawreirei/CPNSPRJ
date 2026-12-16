import { describe, expect, it } from 'vitest';
import { TRIK_TIU } from '../data/trikTiu';
import { cobaQuestion, fmtDurasi, headline, loadTrikTiu, nudgeLine, tempoRows, trikForTutor, trikNudge } from '../domain/trik';
import { buildTutorPrompt, TUTOR_SYSTEM } from '../domain/tutor';

/* Fase 2: the tricks where learning happens (explanations, Laporan Skor, Buku Kesalahan, Tanya AI). */

const PK = { subtest: 'TIU' as const, topic: 'Perbandingan Kuantitatif' };

describe('when an explanation offers the "Trik cepat" card', () => {
  it('only for the TIU types the page covers', () => {
    expect(trikNudge({ subtest: 'TWK', topic: 'Nasionalisme' })).toBeUndefined();
    expect(trikNudge({ subtest: 'TIU', topic: 'Analogi Verbal' })).toBeUndefined();
    expect(trikNudge(PK)?.target).toBe(70);
  });

  it('after a wrong answer, or a right one slower than the target; not after a right one in time', () => {
    expect(trikNudge(PK, { correct: false, timeMs: 20_000 })).toMatchObject({ wrong: true, slow: false });
    expect(trikNudge(PK, { correct: true, timeMs: 130_000 })).toMatchObject({ wrong: false, slow: true });
    expect(trikNudge(PK, { correct: true, timeMs: 60_000 })).toBeUndefined();
    expect(trikNudge(PK, { correct: true })).toBeUndefined();
    // Not answered here (the bank, the notebook list): offered.
    expect(trikNudge(PK)).toMatchObject({ wrong: false, slow: false });
  });

  it('says the time taken against the target', () => {
    expect(nudgeLine(trikNudge(PK, { correct: false, timeMs: 130_000 })!)).toBe('Anda memakai 2 menit 10 detik; target tipe ini 70 detik.');
    expect(nudgeLine(trikNudge(PK, { correct: true, timeMs: 95_000 })!)).toBe('Jawaban tepat, tetapi memakai 1 menit 35 detik; target tipe ini 70 detik.');
    expect(nudgeLine(trikNudge(PK, { correct: false })!)).toBe('Target tipe ini 70 detik per soal.');
  });

  it('formats durations in words', () => {
    expect(fmtDurasi(400)).toBe('1 detik');
    expect(fmtDurasi(28_000)).toBe('28 detik');
    expect(fmtDurasi(120_000)).toBe('2 menit');
    expect(fmtDurasi(145_000)).toBe('2 menit 25 detik');
  });

  it('shows each type its first trick, which has a plain one-line idea', () => {
    for (const t of TRIK_TIU) expect(headline(t).inti.length, t.topic).toBeGreaterThan(20);
  });

  it('loads the page data once, on demand', async () => {
    const a = await loadTrikTiu();
    expect(await loadTrikTiu()).toBe(a);
    expect(a.TRIK_TIU).toBe(TRIK_TIU);
  });
});

describe('Laporan Skor: TIU time per type', () => {
  const stat = (topic: string, total: number, wrong: number, avgMs: number, subtest = 'TIU') => ({ subtest, topic, total, wrong, avgMs });

  it('keeps timed TIU types the page covers, slowest against its target first', () => {
    const rows = tempoRows([
      stat('Deret Angka', 3, 0, 28_000), // 0.8 of 35 s
      stat('Perbandingan Kuantitatif', 4, 3, 140_000), // 2.0 of 70 s
      stat('Penalaran Analitis', 3, 1, 145_000), // 1.2 of 120 s
      stat('Silogisme', 2, 0, 0), // not timed
      stat('Nasionalisme', 5, 1, 90_000, 'TWK'),
    ]);
    expect(rows.map((r) => r.topic)).toEqual(['Perbandingan Kuantitatif', 'Penalaran Analitis', 'Deret Angka']);
    expect(rows[0]).toMatchObject({ correct: 1, total: 4, target: 70, over: true });
    expect(rows[2].over).toBe(false);
  });
});

describe('Tanya AI: "Beri trik cepat" with the written tricks', () => {
  const t = TRIK_TIU.find((x) => x.topic === 'Pasangan Bernilai Sama')!;

  it('gives the tutor every trick of the type, its traps and target, without markdown bold', () => {
    const text = trikForTutor(t);
    for (const x of t.trik) expect(text).toContain(x.title);
    expect(text).toContain('Jebakan:');
    expect(text).toContain('Target waktu: 35 detik');
    expect(text).not.toContain('**');
  });

  it('puts them in the prompt only when given, and tells the tutor to use them', () => {
    const q = cobaQuestion(t)!;
    const plain = buildTutorPrompt(q, { question: 'Beri trik cepat' });
    const withTricks = buildTutorPrompt(q, { question: 'Beri trik cepat', tricks: trikForTutor(t) });
    expect(plain).not.toContain('Trik tertulis');
    expect(withTricks).toContain('Trik tertulis untuk tipe soal Pasangan Bernilai Sama');
    expect(withTricks).toContain('Angka satuan dulu');
    expect(TUTOR_SYSTEM).toContain('jangan mengarang trik lain');
  });
});
