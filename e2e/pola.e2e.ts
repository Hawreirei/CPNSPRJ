import { expect, seriousViolations, test } from './fixtures';

test('Pola Jawaban TWK & TKP: one topic at a time, the answer and the TKP scores hidden until asked for', async ({ page }) => {
  await page.goto('#/');
  await page.getByRole('link', { name: 'Pola Jawaban TWK & TKP' }).first().click();
  await expect(page.getByRole('heading', { name: 'Pola Jawaban TWK & TKP', level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Nasionalisme$/, level: 2 })).toBeVisible();

  // TWK: one right answer, shown with why once asked.
  const hoaks = page.getByRole('article', { name: 'Hoaks dan isu SARA di media sosial' });
  await expect(hoaks).toContainText('Ciri jawaban terbaik');
  await expect(hoaks).toContainText('Jebakan');
  await expect(hoaks).not.toContainText('Jawaban: D.');
  await hoaks.getByRole('button', { name: /^Lihat jawaban/ }).click();
  await expect(hoaks).toContainText('Jawaban: D.');

  // TKP: every option scored 1 to 5, hidden at first.
  await page
    .getByRole('link', { name: /Anti Radikalisme$/ })
    .first()
    .click();
  await expect(page).toHaveURL(/#\/pola\?topik=Anti%20Radikalisme$/);
  // The scoring under the topic's heading (the video's script says it too, in its own words).
  await expect(page.getByText(/^Setiap pilihan bernilai 1 sampai 5 dan tidak ada yang bernilai 0/)).toBeVisible();
  const paham = page.getByRole('article', { name: 'Paham radikal di lingkungan kerja' });
  await expect(paham).not.toContainText('nilai 5');
  await paham.getByRole('button', { name: /^Lihat jawaban/ }).click();
  for (const n of [1, 2, 3, 4, 5]) await expect(paham.getByText(`nilai ${n}`, { exact: true })).toBeVisible();
  await expect(paham).toContainText('Nilai 5: E.');

  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await seriousViolations(page), scheme).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: 'light' });

  // Kisi-kisi SKD opens it at the sub-material's topic.
  await page.goto('#/kisi?sub=TWK');
  const bahasa = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Bahasa Indonesia', level: 3 }) });
  await bahasa.getByRole('link', { name: 'Pola jawaban' }).click();
  await expect(page).toHaveURL(/#\/pola\?topik=Bahasa%20Indonesia$/);
  await expect(page.getByRole('article', { name: 'Kalimat efektif' })).toBeVisible();
});
