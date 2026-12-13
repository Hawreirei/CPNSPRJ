import { expect, keyAndSet, KEY, seriousViolations, test } from './fixtures';

test('the report opens the explanation of any number from its grid', async ({ page }) => {
  await keyAndSet(page);

  // Exam: Q1 wrong, Q2 right and marked unsure, Q10 right, the rest empty.
  await page.getByRole('link', { name: 'Mulai latihan ujian' }).click();
  await page.getByRole('button', { name: 'Mulai ujian' }).click();
  await page.waitForURL(/#\/cat\//);
  await expect(page.getByText('Soal 1', { exact: true })).toBeVisible();
  await page.keyboard.press(KEY === 'A' ? 'b' : 'a');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press(KEY.toLowerCase());
  await page.getByRole('button', { name: 'Ragu-ragu' }).click();
  // Two digits: axe skips a single character when it checks contrast.
  await page.getByRole('button', { name: 'Soal 10, belum dijawab' }).click();
  await page.keyboard.press(KEY.toLowerCase());
  await page.getByRole('button', { name: 'Selesai' }).click();
  await page.getByRole('button', { name: 'Kirim jawaban' }).click();
  await page.waitForURL(/#\/results\//);

  // Every number is on the grid, coloured by its result, before any explanation is opened.
  await expect(page.getByRole('button', { name: /^Pembahasan soal \d+,/ })).toHaveCount(30);
  await expect(page.getByRole('button', { name: 'Pembahasan soal 1, salah' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pembahasan soal 2, benar, ditandai ragu-ragu' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pembahasan soal 3, kosong' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pembahasan soal 10, benar' })).toBeVisible();
  await expect(page.getByText(/^Jawaban Anda: /)).toHaveCount(0);
  // White numbers on the result colours stay readable, light and dark.
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await seriousViolations(page)).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: 'light' });

  // One tap: that number's explanation alone.
  await page.getByRole('button', { name: 'Pembahasan soal 2, benar, ditandai ragu-ragu' }).click();
  await expect(page.getByText('Pembahasan soal 2 dari 30')).toBeVisible();
  await expect(page.getByText(/^Jawaban Anda: /)).toHaveCount(1);
  await expect(page.getByText(`Jawaban Anda: ${KEY}, skor`)).toBeVisible();
  await expect(page.getByRole('button', { name: /^Pembahasan soal 2,/ })).toHaveAttribute('aria-current', 'true');

  // Step to the next and previous numbers.
  await page.getByRole('button', { name: 'Soal 3 ›' }).click();
  await expect(page.getByText('Pembahasan soal 3 dari 30')).toBeVisible();
  await expect(page.getByText('Jawaban Anda: —, skor 0')).toBeVisible();
  await page.getByRole('button', { name: '‹ Soal 2' }).click();
  await page.getByRole('button', { name: '‹ Soal 1' }).click();
  await expect(page.getByText('Pembahasan soal 1 dari 30')).toBeVisible();
  await expect(page.getByRole('button', { name: '‹ Soal 0' })).toHaveCount(0);

  // The lists still work, and leave single-number mode.
  await page.getByRole('button', { name: 'Semua' }).click();
  await expect(page.getByText(/Pembahasan soal \d+ dari/)).toHaveCount(0);
  await expect(page.getByText(/^Jawaban Anda: /)).toHaveCount(30);

  // The notebook names each question's number in that exam, and links straight to it.
  await page.goto('#/review');
  // During a review it is plain text: the report would show the answer before it is tried.
  await expect(page.getByText(/^No\. \d+ · .+ · ujian /)).toBeVisible();
  await expect(page.getByRole('link', { name: /^No\. \d+ · / })).toHaveCount(0);
  await page.goto('#/review?tab=semua');
  await expect(page.getByRole('link', { name: /^No\. \d+ · / })).toHaveCount(29);
  await expect(page.getByText(/· ragu-ragu$/)).toHaveCount(1);
  await page.getByRole('link', { name: /^No\. 3 · / }).click();
  await page.waitForURL(/#\/results\/.*soal=/);
  await expect(page.getByText('Pembahasan soal 3 dari 30')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Pembahasan soal 3,/ })).toHaveAttribute('aria-current', 'true');
});
