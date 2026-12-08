import { describe, expect, it } from 'vitest';
import { currentTopic, DEFAULT_SETTINGS, buildPreset, TOPICS } from '../domain/blueprint';
import { MATERI_SKD } from '../data/materiSkd';
import { gridOf, topicAim, topicAims } from '../domain/materi';
import { buildMultiPrompt, buildPassagePrompt, buildPrompt } from '../domain/prompts';
import { chunkItems, planBatches } from '../engine/plan';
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
      'Kisi-kisi SKD terbaru untuk TIU: menilai penguasaan pengetahuan dan kemampuan mengimplementasikan kemampuan verbal (analogi, silogisme, analitis); kemampuan numerik (berhitung, deret angka, perbandingan kuantitatif, soal cerita); kemampuan figural (analogi, ketidaksamaan, serial). Setiap soal WAJIB menguji salah satu sub-materi itu.',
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
    ).toContain('menganalisis informasi yang diberikan dan menarik kesimpulan');
  });

  it("writes a topic of a learner's own syllabus as the nearest sub-material", () => {
    expect(topicAims('TWK', ['Otonomi Daerah'])).toContain('Topik "Otonomi Daerah" tidak disebut di kisi-kisi SKD terbaru');
  });

  it('never asks for a topic the grid dropped', () => {
    expect(currentTopic('TIU', 'Sinonim')).toBe('Analogi Verbal');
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
    expect(new Set(planBatches(bp, 30).flatMap((b) => b.items.map((i) => i.topic)))).toEqual(new Set(['Analogi Verbal', 'Silogisme']));
  });

  it('keeps syllogism to two statements, as the grid says', () => {
    const p = buildPrompt({ subtest: 'TIU', items: [{ topic: 'Silogisme', difficulty: 'sulit' }] });
    expect(p).toContain('Silogisme tetap dari dua pernyataan sesuai kisi-kisi');
    expect(p).not.toContain('tiga premis');
  });
});
