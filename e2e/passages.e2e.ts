import { readFile } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import { expect, seriousViolations, test } from './fixtures';

async function download(page: Page, format: 'PDF' | 'Word') {
  await page.getByRole('button', { name: /Unduh PDF \/ Word/ }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: new RegExp(`^${format}`) }).click();
  await dialog.getByText('Lengkap', { exact: true }).click();
  const [file] = await Promise.all([page.waitForEvent('download'), dialog.getByRole('button', { name: `Unduh ${format}` }).click()]);
  await page.keyboard.press('Escape');
  return readFile((await file.path())!);
}

/** The passage heading shown above question `n` of an exam or practice session. */
async function passageAt(page: Page, n: number) {
  await expect(page.getByText(`Soal ${n}`, { exact: true })).toBeVisible();
  const region = page.getByRole('region', { name: /^Bacaan untuk soal/ });
  return (await region.count()) ? (await region.getAttribute('aria-label'))! : null;
}

const LABELS = ['A', 'B', 'C', 'D', 'E'] as const;

/**
 * A shared set file with two reading passages (3 and 2 questions) and three hard TKP questions.
 * The newest SKD grid has no reading topic, so new sets no longer make passages; questions that
 * have them still come from the bank, older sets and shared files.
 */
function passageSetFile(): string {
  const reading = [3, 2].flatMap((count, p) => {
    const ids = Array.from({ length: count }, (_, k) => `bacaan-${p + 1}-${k + 1}`);
    const passage = {
      id: `wacana-${p + 1}`,
      title: `Wacana uji ${p + 1}`,
      text: `Ini wacana uji nomor ${p + 1} tentang pelayanan publik di desa. Kantor desa membuka layanan daring agar warga tidak perlu antre. Sebagian warga lanjut usia masih memilih datang langsung, sehingga petugas tetap berjaga di loket.`,
      questionIds: ids,
    };
    return ids.map((id, k) => ({
      id,
      subtest: 'TIU',
      topic: 'Pemahaman Bacaan',
      difficulty: 'sulit',
      stem: `Pertanyaan ${k + 1} tentang wacana uji ${p + 1}: apa gagasan yang tepat?`,
      options: LABELS.map((label) => ({ label, text: `Pernyataan ${label} untuk wacana ${p + 1} soal ${k + 1}`, score: label === 'A' ? 5 : 0 })),
      answer: 'A',
      explanation: `Kalimat kedua wacana ${p + 1} mendukung pernyataan A. Jawaban: A.`,
      passage,
      flags: [],
      source: 'ai',
    }));
  });
  const tkp = [1, 2, 3].map((n) => ({
    id: `tkp-${n}`,
    subtest: 'TKP',
    topic: 'Pelayanan Publik',
    difficulty: 'sulit',
    stem: `Situasi uji ${n}: seorang warga meminta bantuan di luar jam layanan. Apa yang Anda lakukan?`,
    options: LABELS.map((label, i) => ({
      label,
      text: `Tindakan ${label} untuk situasi ${n}`,
      score: 5 - i,
      rationale: `Alasan skor ${5 - i} untuk tindakan ${label} situasi ${n}`,
    })),
    explanation: `Tindakan A paling sesuai dengan nilai pelayanan publik (situasi ${n}).`,
    flags: [],
    source: 'ai',
  }));
  return JSON.stringify({
    app: 'cpns-skd-builder',
    kind: 'set',
    version: 1,
    set: {
      name: 'Set wacana uji',
      blueprint: {
        sections: [
          { subtest: 'TIU', count: 5, topics: ['Pemahaman Bacaan'], difficulty: 'sulit' },
          { subtest: 'TKP', count: 3, topics: ['Pelayanan Publik'], difficulty: 'sulit' },
        ],
        durationMinutes: 10,
        passing: { TWK: 0, TIU: 0, TKP: 0 },
      },
    },
    questions: [...reading, ...tkp],
  });
}

test('reading passages keep their questions together everywhere, and hard TKP explains every score', async ({ page }) => {
  await page.goto('#/import');
  await page.getByLabel('Pilih berkas set (.cpnsset.json)').setInputFiles({ name: 'wacana.cpnsset.json', mimeType: 'application/json', buffer: Buffer.from(passageSetFile()) });
  await page.getByRole('button', { name: 'Impor set' }).click();
  await page.waitForURL(/#\/sets\/[\w-]+$/);
  await expect(page.locator('article')).toHaveCount(8);
  const setId = page.url().split('/').pop();

  // Set page: each passage in full above its first question, folded on the others.
  await expect(page.getByRole('region', { name: /^Bacaan untuk soal 1–3: Wacana uji/ })).toBeVisible();
  await expect(page.getByRole('region', { name: /^Bacaan untuk soal 4–5: Wacana uji/ })).toBeVisible();
  await expect(page.locator('summary', { hasText: /^Bacaan untuk soal/ })).toHaveCount(3);
  // Hard TKP: a reason under every option in the explanation view.
  await page.getByRole('button', { name: 'Pembahasan', exact: true }).click();
  await expect(page.getByText(/^Alasan skor [1-5] untuk tindakan [A-E] situasi \d+$/)).toHaveCount(15);
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await seriousViolations(page), scheme).toEqual([]);
  }

  const pdf = await download(page, 'PDF');
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
  const docx = await download(page, 'Word');
  expect(docx.subarray(0, 2).toString()).toBe('PK');

  // Practice: the passage stays in view while moving through its questions.
  await page.goto(`#/simulation?set=${setId}&mode=practice`);
  await page.getByRole('button', { name: 'Mulai latihan' }).click();
  const first = await passageAt(page, 1);
  expect(first).toMatch(/^Bacaan untuk soal 1–3: Wacana uji \d+$/);
  await page.keyboard.press('a');
  await page.keyboard.press('Enter');
  expect(await passageAt(page, 2)).toBe(first);

  // A shuffled exam moves whole passages: each passage's questions stay next to each other.
  await page.goto(`#/simulation?set=${setId}`);
  await page.getByLabel('Acak urutan soal di dalam tiap sub-tes').check();
  await page.getByRole('button', { name: 'Mulai ujian' }).click();
  await page.waitForURL(/#\/cat\//);
  const seen: (string | null)[] = [];
  for (let n = 1; n <= 5; n++) {
    seen.push(await passageAt(page, n));
    await page.keyboard.press('ArrowRight');
  }
  const titles = seen.map((s) => s!.replace(/^Bacaan untuk soal [\d–]+: /, ''));
  expect(new Set(titles).size).toBe(2);
  // Contiguous: the title changes exactly once, and each heading names the right numbers.
  expect(titles.filter((t, i) => i > 0 && t !== titles[i - 1])).toHaveLength(1);
  const split = titles.findIndex((t) => t !== titles[0]);
  expect(seen[0]).toMatch(new RegExp(`^Bacaan untuk soal 1–${split}:`));
  expect(seen[4]).toMatch(new RegExp(`^Bacaan untuk soal ${split + 1}–5:`));
});
