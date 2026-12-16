import { expect, seriousViolations, test } from './fixtures';

test('Tips & Trik TIU: strategy first, then one question type at a time with a question to try against the clock', async ({ page }) => {
  await page.goto('#/');
  await page.getByRole('link', { name: 'Tips & Trik TIU' }).first().click();
  await expect(page.getByRole('heading', { name: 'Tips & Trik TIU', level: 1 })).toBeVisible();

  // Strategi umum: the passing threshold as correct answers, the time split, the five moves.
  await expect(page.getByRole('heading', { name: 'Strategi umum', level: 2 })).toBeVisible();
  await expect(page.getByText(/soal benar dari 35 sudah mencapai ambang TIU \(80\)/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Tiga lintasan' })).toBeVisible();
  await expect(page.getByText('Angka satuan.', { exact: true })).toBeVisible();

  // A type: recognise it, the order of work, tricks timed the usual way and the quick way, traps.
  await page
    .getByRole('link', { name: /^Pasangan Bernilai Sama/ })
    .first()
    .click();
  await expect(page).toHaveURL(/#\/trik\?topik=Pasangan%20Bernilai%20Sama$/);
  await expect(page.getByRole('heading', { name: /Pasangan Bernilai Sama$/, level: 2 })).toBeVisible();
  await expect(page.getByText('KILAT · target 35 detik')).toBeVisible();
  await expect(page.getByText('Kenali dalam 5 detik')).toBeVisible();
  await expect(page.getByText('Cara cepat').first()).toBeVisible();
  await expect(page.getByLabel('Latihan dan jebakan')).toContainText('Jebakan');

  // The question to try: the key checked, the time taken against the target.
  const coba = page.getByRole('region', { name: 'Coba 1 soal' });
  await coba.getByRole('button', { name: /^C / }).click();
  await expect(coba.getByRole('status')).toContainText(/Jawaban Anda C, tepat, dalam \d+ detik/);
  await expect(coba).toContainText('Jawaban: C.');

  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await seriousViolations(page), scheme).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: 'light' });

  // A picture type draws its question with the Lab Pola generators, and offers another.
  await page
    .getByRole('link', { name: /^Matriks Figural/ })
    .first()
    .click();
  await expect(coba.getByRole('button', { name: 'Soal lain' })).toBeVisible();
  await expect(coba.getByRole('button', { name: /^A/ }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Buka di Lab Pola' })).toHaveAttribute('href', /#\/lab\?resep=/);

  // Kisi-kisi SKD and Kamus Rumus TIU open it at the type.
  await page.goto('#/kisi?sub=TIU');
  const deret = page.getByRole('article').filter({ has: page.getByRole('heading', { name: /^Deret angka/i, level: 3 }) });
  await deret.getByRole('link', { name: 'Tips & trik', exact: true }).click();
  await expect(page).toHaveURL(/#\/trik\?topik=Deret%20Angka$/);
  await page.goto('#/kamus?topik=Silogisme');
  await page.getByRole('link', { name: 'Tips & trik', exact: true }).click();
  await expect(page.getByRole('heading', { name: /Silogisme$/, level: 2 })).toBeVisible();
});
