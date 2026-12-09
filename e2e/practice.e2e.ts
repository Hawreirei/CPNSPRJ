import type { Page } from '@playwright/test';
import { expect, keyAndSet, KEY, test } from './fixtures';

/** Answers stored for the open attempt, read straight from IndexedDB. */
function storedAnswers(page: Page) {
  const id = page.url().split('/').pop()!;
  return page.evaluate(
    (attemptId) =>
      new Promise<number>((resolve, reject) => {
        const open = indexedDB.open('cpns-skd-builder');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const get = open.result.transaction('attempts').objectStore('attempts').get(attemptId);
          get.onerror = () => reject(get.error);
          get.onsuccess = () => {
            open.result.close();
            resolve(Object.keys(get.result?.answers ?? {}).length);
          };
        };
      }),
    id,
  );
}

test('practice shows the key after each answer, locks it, and stays off the exam charts', async ({ page }) => {
  await keyAndSet(page);
  await page.getByRole('link', { name: 'Mulai latihan ujian' }).click();
  await page.getByRole('radio', { name: /Latihan/ }).click();

  // Practise TWK only.
  await page.getByRole('checkbox', { name: /semua topik TIU/ }).uncheck();
  await page.getByRole('checkbox', { name: /semua topik TKP/ }).uncheck();
  await expect(page.getByText('Topik yang dilatih (10 soal)')).toBeVisible();
  await page.getByRole('button', { name: 'Mulai latihan' }).click();
  await page.waitForURL(/#\/practice\//);

  // Wrong answer: the key and the explanation appear at once.
  await expect(page.getByText('Soal 1', { exact: true })).toBeVisible();
  // The set's topics are drawn by weight, so which topic comes first varies from run to run.
  const firstTopic = (await page.getByRole('heading', { name: 'Soal 1', exact: true }).locator('xpath=..').locator(':scope > :nth-child(3)').innerText()).trim();
  await page.keyboard.press('b');
  await expect(page.getByText(`Kurang tepat. Jawaban yang benar: ${KEY}.`)).toBeVisible();
  await expect(page.getByText(/^Pembahasan/).first()).toBeVisible();
  // The answer is final.
  await page.keyboard.press(KEY.toLowerCase());
  await expect(page.getByRole('button', { name: /^B Pernyataan/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: /^A Pernyataan/ })).toHaveAttribute('aria-pressed', 'false');

  await page.keyboard.press('Enter');
  await expect(page.getByText('Soal 2', { exact: true })).toBeVisible();
  await page.keyboard.press(KEY.toLowerCase());
  await expect(page.getByText('Benar. +5')).toBeVisible();

  // Survives a reload. The screen updates before the answer is written, so wait for the write first.
  await expect.poll(() => storedAnswers(page)).toBe(2);
  await page.reload();
  await expect(page.getByText('Benar. +5')).toBeVisible();
  await expect(page.getByText('Benar 1 / 2')).toBeVisible();

  await page.getByRole('button', { name: 'Selesai', exact: true }).click();
  await page.getByRole('button', { name: 'Lihat hasil', exact: true }).click();
  await page.waitForURL(/#\/results\//);
  await expect(page.getByRole('heading', { name: /Laporan skor/ })).toContainText('Latihan');
  await expect(page.getByText('tidak masuk grafik skor ujian', { exact: false })).toBeVisible();
  await expect(page.getByText('Belum memenuhi ambang batas')).toHaveCount(0);

  // "Latih ulang topik ini" comes back to practice with the weak topics picked.
  await page.getByRole('link', { name: 'Latih ulang topik ini' }).click();
  await expect(page.getByRole('radio', { name: /Latihan/ })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('button', { name: firstTopic, exact: true })).toHaveAttribute('aria-pressed', 'true');

  await page.goto('#/progress');
  await expect(page.getByText('0 ujian dan 1 latihan selesai.', { exact: false })).toBeVisible();
  await expect(page.getByText('Belum ada data.').first()).toBeVisible();
});
