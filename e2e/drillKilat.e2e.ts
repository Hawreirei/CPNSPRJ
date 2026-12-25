import { expect, seriousViolations, test } from './fixtures';
import { fakeVideo, playsFromCaraCepat } from './videoMock';

test('Drill Kilat: five questions of one type against its target, then the time per question', async ({ page }) => {
  await page.clock.install();
  await page.goto('#/trik?topik=Matriks%20Figural');
  await page.getByRole('link', { name: 'Drill Kilat 5 soal' }).click();
  await expect(page).toHaveURL(/#\/drill\?topik=Matriks%20Figural$/);
  await expect(page.getByRole('heading', { name: 'Drill Kilat', level: 1 })).toBeVisible();
  await expect(page.getByLabel('Tipe soal')).toHaveValue('Matriks Figural');
  await expect(page.getByText('target 70 detik per soal', { exact: false })).toBeVisible();
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await seriousViolations(page), scheme).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: 'light' });

  // Picture questions are drawn by the app: no key, no AI.
  await page.getByRole('button', { name: 'Mulai Drill Kilat Matriks Figural' }).click();
  await page.waitForURL(/#\/practice\//);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Drill Kilat');
  await expect(page.getByText('1 / 5')).toBeVisible();
  const ring = page.getByRole('timer');
  await expect(ring).toContainText('dari 70 detik');

  // Over the target: the ring says so, and the question stays.
  await page.clock.fastForward('01:20');
  await expect(ring).toContainText('Lewat target');
  await expect(ring).toHaveAttribute('aria-label', /^Waktu soal ini (8\d) detik, target 70 detik$/);
  expect(await seriousViolations(page)).toEqual([]);

  // Answer all five quickly, the first one 80 seconds in.
  for (let i = 1; i <= 5; i++) {
    await expect(page.getByText(`${i} / 5`)).toBeVisible();
    await page.keyboard.press('a');
    await expect(page.getByText(/^(Benar\. \+5|Kurang tepat\.)/)).toBeVisible();
    if (i < 5) await page.getByRole('button', { name: 'Berikutnya →' }).click();
  }
  await page.getByRole('button', { name: 'Selesai & lihat hasil' }).click();
  await expect(page.getByRole('dialog', { name: 'Akhiri Drill Kilat?' })).toBeVisible();
  await page.getByRole('button', { name: 'Lihat hasil', exact: true }).click();
  await page.waitForURL(/#\/results\//);

  const card = page.getByRole('region', { name: 'Hasil Drill Kilat · Matriks Figural' });
  await expect(card).toContainText('Dalam target4 dari 5 soal');
  await expect(card.getByRole('listitem')).toHaveCount(5);
  await expect(card.getByRole('listitem').filter({ hasText: /1 menit 2\d detik/ })).toHaveCount(1);
  await expect(card.getByText(', lewat target')).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Drill lagi' })).toHaveAttribute('href', '#/drill?topik=Matriks%20Figural');
  // On average within the target: no video is suggested.
  await expect(card.getByRole('note', { name: 'Saran video' })).toHaveCount(0);
  // One type only: the TIU time table would repeat the card.
  await expect(page.getByRole('region', { name: 'TIU: waktu per tipe soal' })).toHaveCount(0);
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await seriousViolations(page), scheme).toEqual([]);
  }
});

test("Drill Kilat over the target on average suggests the type's video, at the quick way", async ({ page }) => {
  await fakeVideo(page);
  await page.clock.install();
  await page.goto('#/drill?topik=Matriks%20Figural');
  await page.getByRole('button', { name: 'Mulai Drill Kilat Matriks Figural' }).click();
  await page.waitForURL(/#\/practice\//);
  await expect(page.getByText('1 / 5')).toBeVisible();
  await page.clock.fastForward('02:00');
  await page.keyboard.press('a');
  await expect(page.getByText(/^(Benar\. \+5|Kurang tepat\.)/)).toBeVisible();
  await page.getByRole('button', { name: 'Selesai', exact: true }).click();
  await page.getByRole('button', { name: 'Lihat hasil', exact: true }).click();
  await page.waitForURL(/#\/results\//);
  const saran = page.getByRole('note', { name: 'Saran video' });
  await expect(saran).toContainText('Rata-rata Anda lewat dari target.');
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await seriousViolations(page), scheme).toEqual([]);
  }
  await saran.getByRole('link', { name: 'Tonton video (1:34)' }).click();
  await playsFromCaraCepat(page);
});
