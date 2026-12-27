/**
 * Builds the printed Mini SKD: 30 hand-checked questions (10 TWK, 10 TIU, 10 TKP) on the newest SKD
 * grid, with answer sheet, key, explanations and an invitation to the web app.
 *
 *   npx vitest run --config scripts/mini-set/vitest.config.ts   # checks the questions, writes the HTML
 *   node scripts/mini-set/cetak.mjs                             # prints it to docs/mini-set-skd/
 *
 * Every question goes through the same checks as the Tryout sets (scripts/starter/build.ts); the build
 * stops on any warning. The picture questions are drawn from fixed seeds, so a rebuild gives the same set.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { MATERI_SKD } from '../../src/data/materiSkd';
import { buildPreset, DEFAULT_SETTINGS, scaledPassing } from '../../src/domain/blueprint';
import { generateProcedural } from '../../src/domain/procedural';
import { isTopOption } from '../../src/domain/examPackage';
import { loadMath, validateQuestion } from '../../src/domain/validators';
import { OPTION_LABELS, type OptionLabel, type Question, type Subtest } from '../../src/domain/types';
import { hashText } from '../../src/lib/id';
import { renderHtml, type Butir } from './halaman';
import { TIU, TKP, TWK, type SoalKunci, type SoalSkor } from './soal';

const OUT = 'node_modules/.tmp/mini-set';

/** mulberry32: the same seed always draws the same picture question. */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** The picture questions: seed, the key it must give, and the explanation written for print. */
const GAMBAR: { topik: string; seed: number; kunci: OptionLabel; bahas: string; pengecoh: Partial<Record<OptionLabel, string>> }[] = [
  {
    topik: 'Analogi Figural',
    seed: 48,
    kunci: 'A',
    bahas:
      'Dari gambar 1 ke gambar 2, setiap bentuk pindah ke ruang di seberangnya, dan panahnya berbalik arah. Pada gambar 3, persegi panjang pindah dari kiri ke kanan, setengah lingkaran dari bawah ke atas, dan panah dari atas ke bawah sambil berbalik menghadap kanan.',
    pengecoh: {
      B: 'Panahnya sudah pindah, tetapi belum berbalik arah.',
      C: 'Persegi panjangnya belum pindah ke kanan.',
      D: 'Panahnya berbalik, tetapi belum pindah ke bawah.',
      E: 'Persegi panjang dan panahnya diputar seperempat putaran.',
    },
  },
  {
    topik: 'Deret Figural',
    seed: 25,
    kunci: 'E',
    bahas:
      'Lihat kedua juring satu per satu. Juring hitam selalu bergeser 1 juring berlawanan arah jarum jam. Juring arsir maju 2 juring searah jarum jam, lalu mundur 1 juring, bergantian. Dari gambar 4, juring hitam bergeser 1 lagi, dan giliran juring arsir mundur 1. Cek ke gambar 6: juring hitam bergeser 1 dan juring arsir maju 2, cocok.',
    pengecoh: {
      A: 'Juring hitam tidak bergeser, dan juring arsir justru maju 1.',
      B: 'Sama persis dengan gambar 4.',
      C: 'Juring arsirnya benar, tetapi juring hitam belum bergeser.',
      D: 'Juring arsirnya benar, tetapi juring hitam bergeser 2 juring.',
    },
  },
  {
    topik: 'Matriks Figural',
    seed: 14,
    kunci: 'D',
    bahas:
      'Kotak ketiga hanya berisi garis yang ada di kedua kotak sebelumnya. Baris pertama dan kedua mengikuti aturan ini. Pada baris ketiga, garis yang ada di kedua kotak adalah lengkung ke kanan atas, lengkung ke kiri bawah, dan busur di kanan bawah.',
    pengecoh: {
      A: 'Garis yang hanya ada di kotak pertama, bukan yang sama.',
      B: 'Semua garis dari kedua kotak digabung.',
      C: 'Busur di kanan atas hanya ada di kotak pertama.',
      E: 'Sama persis dengan kotak pertama.',
    },
  },
];

let n = 0;
const base = (sub: Subtest, topic: string, difficulty: Question['difficulty'], stem: string) => ({
  id: `mini-${++n}`,
  subtest: sub,
  topic,
  difficulty,
  stem,
  flags: [],
  locked: false,
  starred: false,
  hash: hashText(stem),
  source: 'manual' as const,
  createdAt: 0,
  updatedAt: 0,
});

function kunci(s: SoalKunci): Butir {
  const trap = new Map(s.pengecoh);
  const at = OPTION_LABELS.indexOf(s.huruf);
  const wrong = s.pengecoh.map(([t]) => t);
  const texts = s.urut ?? [...wrong.slice(0, at), s.kunci, ...wrong.slice(at)];
  if (texts.length !== 5 || new Set(texts).size !== 5) throw new Error(`${s.soal}: perlu 5 opsi berbeda`);
  if (texts[at] !== s.kunci) throw new Error(`${s.soal}: huruf kunci tidak cocok`);
  const options = texts.map((text, i) => {
    if (i !== at && !trap.has(text)) throw new Error(`${s.soal}: "${text}" belum punya jebakan`);
    return { label: OPTION_LABELS[i], text, score: i === at ? 5 : 0, ...(i === at ? {} : { rationale: trap.get(text) }) };
  });
  const stem = [s.soal, s.tanya].filter(Boolean).join('\n');
  return {
    q: {
      ...base(s.sub, s.topik, s.tingkat, stem),
      options,
      answer: s.huruf,
      explanation: `${s.bahas} Jawaban: ${s.huruf}.`,
      ...(s.rujukan ? { reference: s.rujukan } : {}),
      ...(s.hitung ? { mathExpression: s.hitung } : {}),
    },
    soal: s.soal,
    tabel: s.tabel,
    tanya: s.tanya,
    bahas: s.bahas,
  };
}

function skor(s: SoalSkor): Butir {
  if ([...s.letak].sort().join('') !== 'ABCDE' || s.opsi.length !== 5) throw new Error(`${s.soal}: letak opsi keliru`);
  const options = OPTION_LABELS.map((label) => {
    const k = s.letak.indexOf(label);
    return { label, text: s.opsi[k][0], score: 5 - k, rationale: s.opsi[k][1] };
  });
  return { q: { ...base('TKP', s.topik, s.tingkat, s.soal), options, explanation: options.map((o) => o.rationale).join(' ') }, soal: s.soal, bahas: '' };
}

function gambar(g: (typeof GAMBAR)[number]): Butir {
  const q = generateProcedural(g.topik, 'sulit', 1, { rand: seeded(g.seed) })[0];
  expect(q.answer, `${g.topik}: seed ${g.seed} memberi kunci lain, soal gambarnya berubah`).toBe(g.kunci);
  const options = q.options.map((o) => (o.label === q.answer ? o : { ...o, rationale: g.pengecoh[o.label] }));
  expect(options.filter((o) => o.label !== q.answer && !o.rationale).map((o) => o.label)).toEqual([]);
  return { q: { ...q, id: `mini-${++n}`, options, createdAt: 0, updatedAt: 0 }, soal: q.stem, bahas: g.bahas };
}

it('builds the Mini SKD', async () => {
  await loadMath();
  const butir = [...TWK.map(kunci), ...TIU.map(kunci), ...GAMBAR.map(gambar), ...TKP.map(skor)].map((b) => ({ ...b, q: validateQuestion(b.q) }));
  const of = (s: Subtest) => butir.filter((b) => b.q.subtest === s);

  // The size and time of "Latihan Singkat", and at least one question for every sub-material of the grid.
  const preset = buildPreset('mini', DEFAULT_SETTINGS);
  for (const s of preset.sections) expect(of(s.subtest).length, s.subtest).toBe(s.count);
  const materi = MATERI_SKD.map((m) => ({
    ...m,
    nomor: butir.flatMap((b, i) => (b.q.subtest === m.subtest && m.topics.includes(b.q.topic) ? [i + 1] : [])),
  }));
  expect(materi.filter((m) => !m.nomor.length).map((m) => m.name)).toEqual([]);

  // The app's own checks.
  const warned = butir.filter((b) => b.q.flags.some((f) => f.severity === 'warn' || f.kind === 'math-corrected'));
  expect(warned.map((b) => `${b.q.topic}: ${b.q.flags.map((f) => f.message).join(' | ')}`)).toEqual([]);

  // No letter and no length rank gives the answer away.
  for (const s of ['TWK', 'TIU', 'TKP'] as const) {
    const at = of(s).map((b) => (s === 'TKP' ? b.q.options.find((o) => isTopOption(b.q, o))!.label : b.q.answer!));
    expect(
      OPTION_LABELS.map((l) => at.filter((x) => x === l).length),
      `${s}: letak kunci`,
    ).toEqual([2, 2, 2, 2, 2]);
  }
  const longer = (b: Butir, text: string) => b.q.options.filter((o) => o.text.length > text.length).length;
  const worded = [...of('TWK'), ...of('TIU')].filter((b) => !b.q.mathExpression && !b.q.options.some((o) => o.figure || o.text.includes('$')));
  const keyRank = worded.map((b) => longer(b, b.q.options.find((o) => o.label === b.q.answer)!.text));
  const perRank = [0, 1, 2, 3, 4].map((r) => keyRank.filter((x) => x === r).length);
  expect(Math.max(...perRank), `kunci menurut urutan panjang ${perRank}`).toBeLessThanOrEqual((worded.length * 2) / 5);
  const byLength = of('TKP').map((b) => [...b.q.options].sort((x, y) => y.text.length - x.text.length).map((o) => o.score));
  const rankMeans = [0, 1, 2, 3, 4].map((r) => byLength.reduce((sum, x) => sum + x[r], 0) / byLength.length);
  expect(Math.max(...rankMeans), `skor TKP menurut urutan panjang ${rankMeans}`).toBeLessThanOrEqual(3.7);
  expect(byLength.filter((x) => x[0] === 5).length, 'opsi TKP terbaik paling panjang').toBeLessThanOrEqual(2);

  const passing = Object.fromEntries(preset.sections.map((s) => [s.subtest, scaledPassing(DEFAULT_SETTINGS.passing[s.subtest], s.count, DEFAULT_SETTINGS.counts[s.subtest])!]));
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}/mini-skd.html`, renderHtml({ butir, materi, menit: preset.durationMinutes, passing: passing as Record<Subtest, number>, penuh: DEFAULT_SETTINGS }));
});
