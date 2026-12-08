import { describe, expect, it } from 'vitest';
import { currentTopic, DEFAULT_SETTINGS, buildPreset, LEGACY_TOPICS, TOPIC_WEIGHTS, TOPICS } from '../domain/blueprint';
import { MATERI_SKD } from '../data/materiSkd';
import { gridOf, topicAim, topicAims } from '../domain/materi';
import { buildMultiPrompt, buildPassagePrompt, buildPrompt } from '../domain/prompts';
import { chunkItems, planBatches, topicSequence } from '../engine/plan';
import { PROCEDURAL_TOPICS } from '../domain/blueprint';
import { FIGURAL_EXTRA } from '../data/materiSkd';

describe('new SKD questions follow the newest grid', () => {
  it('every AI topic of a full SKD set has an aim from the grid', () => {
    for (const s of ['TWK', 'TIU', 'TKP'] as const) for (const t of TOPICS[s].filter((t) => !PROCEDURAL_TOPICS.has(t))) expect(topicAim(s, t), `${s} ${t}`).toBeTruthy();
  });

  it('a full SKD set has only topics of the grid, drawn ones included', () => {
    const bp = buildPreset('full', DEFAULT_SETTINGS);
    for (const sec of bp.sections) for (const t of sec.topics) expect(topicAim(sec.subtest, t), `${sec.subtest} ${t}`).toBeTruthy();
    for (const t of FIGURAL_EXTRA) expect(bp.sections.find((x) => x.subtest === 'TIU')!.topics).not.toContain(t);
  });

  it('names every sub-material of the grid in each SKD prompt', () => {
    expect(gridOf('TIU')).toBe(
      'Kisi-kisi SKD terbaru untuk TIU: menilai penguasaan pengetahuan dan kemampuan mengimplementasikan kemampuan verbal (silogisme, penalaran induktif, penalaran analitis); kemampuan numerik (berhitung, deret angka, perbandingan kuantitatif, soal cerita); kemampuan figural (analogi gambar, serial gambar, penalaran matriks). Setiap soal WAJIB menguji salah satu sub-materi itu.',
    );
    for (const s of ['TWK', 'TKP'] as const) for (const m of MATERI_SKD.filter((m) => m.subtest === s)) expect(gridOf(s)).toContain(m.name.toLowerCase());
    expect(buildPrompt({ subtest: 'TKP', items: [{ topic: 'Pelayanan Publik', difficulty: 'sedang' }] })).toContain('anti radikalisme');
    expect(buildMultiPrompt([{ subtest: 'TWK', items: [{ topic: 'Pancasila', difficulty: 'sedang' }] }])).toContain('Kisi-kisi SKD terbaru untuk TWK');
    expect(
      buildPassagePrompt({
        items: [
          { topic: 'Pemahaman Bacaan', difficulty: 'sedang' },
          { topic: 'Pemahaman Bacaan', difficulty: 'sedang' },
        ],
        sizes: [2],
      }),
    ).toContain('Kisi-kisi SKD terbaru untuk TIU');
  });

  it("writes a topic of a learner's own syllabus as the nearest sub-material", () => {
    expect(topicAims('TWK', ['Otonomi Daerah'])).toContain('Topik "Otonomi Daerah" tidak disebut di kisi-kisi SKD terbaru');
  });

  it('never asks for a topic the grid dropped', () => {
    expect(currentTopic('TIU', 'Sinonim')).toBe('Penalaran Induktif');
    expect(currentTopic('TIU', 'Analogi Verbal')).toBe('Penalaran Induktif');
    expect(currentTopic('TIU', 'Figural Berbeda')).toBe('Analogi Figural');
    expect(currentTopic('TWK', 'Sejarah Indonesia')).toBe('Nasionalisme');
    expect(currentTopic('TKP', 'Semangat Berprestasi')).toBe('Profesionalisme');
    expect(currentTopic('TKP', 'Orientasi pada Orang Lain')).toBe('Pelayanan Publik');
    expect(currentTopic('TIU', 'Silogisme')).toBe('Silogisme');
    const batches = chunkItems(
      'TKP',
      [
        { topic: 'Pengendalian Diri', difficulty: 'sedang' },
        { topic: 'Jejaring Kerja', difficulty: 'sulit' },
      ],
      30,
    );
    expect(batches.flatMap((b) => b.items.map((i) => i.topic))).toEqual(['Profesionalisme', 'Jejaring Kerja']);
    // A custom syllabus with old topics.
    const bp = buildPreset('tiu', DEFAULT_SETTINGS);
    bp.sections[0].topics = ['Sinonim', 'Antonim', 'Silogisme'];
    expect(new Set(planBatches(bp, 30).flatMap((b) => b.items.map((i) => i.topic)))).toEqual(new Set(['Penalaran Induktif', 'Silogisme']));
  });

  it('asks for syllogisms of two or three premises, as the grid says', () => {
    const p = buildPrompt({ subtest: 'TIU', items: [{ topic: 'Silogisme', difficulty: 'sulit' }] });
    expect(p).toContain('Silogisme dari dua atau tiga premis sesuai kisi-kisi');
    expect(p).not.toContain('Analogi memakai hubungan kata');
  });
});

describe('the newest grid: what a set holds', () => {
  const DROPPED = {
    TWK: ['Sejarah Indonesia', 'Pilar Negara'],
    TIU: ['Analogi Verbal', 'Pemahaman Bacaan', 'Jarak, Waktu, Kecepatan', 'Transformasi Figural', 'Figural Berbeda', 'Ruang dan Kubus', 'Gabungan Gambar'],
    TKP: [] as string[],
  };
  const planned = (id: 'full' | 'mini') => planBatches(buildPreset(id, DEFAULT_SETTINGS), 30).flatMap((b) => b.items.map((i) => [b.subtest, i.topic] as const));

  it('never puts a dropped topic in a new set, and maps each to a topic of the grid', () => {
    for (const s of ['TWK', 'TIU', 'TKP'] as const) {
      for (const t of DROPPED[s]) {
        expect(TOPICS[s], t).not.toContain(t);
        expect(TOPICS[s], t).toContain(currentTopic(s, t));
      }
      for (const [old, now] of Object.entries(LEGACY_TOPICS[s] ?? {})) expect(TOPICS[s], `${old} → ${now}`).toContain(now);
    }
    for (let k = 0; k < 20; k++) {
      for (const [s, t] of [...planned('full'), ...planned('mini')]) expect(DROPPED[s as 'TWK'], `${s} ${t}`).not.toContain(t);
    }
  });

  it('gives each sub-material of a full set its number of questions', () => {
    const items = planned('full');
    for (const m of MATERI_SKD.filter((x) => x.subtest !== 'TKP')) {
      expect(items.filter(([s, t]) => s === m.subtest && m.topics.includes(t)).length, m.id).toBe(m.count);
    }
    // TKP's counts add up to 46 in the grid: its 45 questions keep the shares, 7 or 8 each.
    const tkp = MATERI_SKD.filter((x) => x.subtest === 'TKP').map((m) => items.filter(([s, t]) => s === 'TKP' && m.topics.includes(t)).length);
    expect(tkp.reduce((a, b) => a + b, 0)).toBe(45);
    for (const n of tkp) expect([7, 8]).toContain(n);
  });

  it('shares each sub-material’s count among its topics', () => {
    for (const m of MATERI_SKD)
      expect(
        m.topics.reduce((n, t) => n + TOPIC_WEIGHTS[m.subtest][t], 0),
        m.id,
      ).toBe(m.count);
    for (const s of ['TWK', 'TIU', 'TKP'] as const) expect(Object.keys(TOPIC_WEIGHTS[s]).sort()).toEqual([...TOPICS[s]].sort());
  });

  it('breaks ties at random, so a short set does not always skip the same topics', () => {
    const tiu = TOPIC_WEIGHTS.TIU;
    const seen = new Set<string>();
    for (let seed = 1; seed <= 10; seed++) {
      let x = seed;
      const seq = topicSequence(TOPICS.TIU, 10, tiu, () => (x = (x * 16807) % 2147483647) / 2147483647);
      expect(seq).toHaveLength(10);
      seen.add([...seq].sort().join());
    }
    expect(seen.size).toBeGreaterThan(1);
  });
});
