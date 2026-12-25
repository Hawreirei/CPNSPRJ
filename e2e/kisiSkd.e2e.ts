import { expect, seriousViolations, test } from './fixtures';

test('Kisi-kisi SKD: each sub-material with its aim, count, form, practice and study links', async ({ page }) => {
  await page.goto('#/');
  await page.getByRole('link', { name: 'Kisi-kisi SKD' }).first().click();
  await expect(page.getByRole('heading', { name: 'Kisi-kisi SKD', level: 1 })).toBeVisible();
  // CPNS numbers from Settings, not the decree's.
  await expect(page.getByRole('row', { name: /TKP.*45.*225.*166/ })).toBeVisible();
  // No decree number or year on screen (product owner's decision).
  await expect(page.getByRole('main').getByText(/Nomor 406|MenPAN|2026/)).toHaveCount(0);

  await expect(page.getByRole('heading', { name: 'Bahasa Indonesia', level: 3 })).toBeVisible();
  const nasionalisme = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Nasionalisme', level: 3 }) });
  await expect(nasionalisme.getByText('6 soal')).toBeVisible();
  await expect(nasionalisme.getByText(/tantangan era digital/)).toBeVisible();
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await seriousViolations(page), scheme).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: 'light' });

  await page.getByRole('tab', { name: /TKP/ }).click();
  await expect(page.getByRole('heading', { name: 'Anti radikalisme', level: 3 })).toBeVisible();
  await expect(page.getByText(/pengetahuan terhadap anti radikalisme/)).toBeVisible();

  await page.getByRole('tab', { name: /TIU/ }).click();
  await expect(page.getByRole('heading', { name: 'Kemampuan numerik' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Penalaran induktif', level: 3 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Penalaran matriks', level: 3 })).toBeVisible();
  for (const gone of ['Analogi Verbal', 'Pemahaman Bacaan']) await expect(page.getByText(gone, { exact: true })).toHaveCount(0);
  // Topics with a video are marked; the mark opens it (#180).
  const berhitung = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Berhitung', level: 3 }) });
  await expect(berhitung.getByRole('link', { name: /^Video / })).toHaveCount(4);
  await expect(berhitung.getByRole('link', { name: 'Video Aritmetika' })).toHaveAttribute('href', '#/trik?topik=Aritmetika&bab=Hook');
  expect(await seriousViolations(page)).toEqual([]);
  await page.getByRole('link', { name: 'Kamus: Penalaran Analitis' }).click();
  await expect(page).toHaveURL(/#\/kamus\?topik=Penalaran/);
  await expect(page.getByRole('heading', { name: 'Penalaran Analitis', level: 2 })).toBeVisible();

  await page.goto('#/kisi');
  await expect(page.getByRole('link', { name: 'Kartu: Nilai dasar bela negara' })).toBeVisible();
  await page.getByRole('link', { name: 'Kartu: Bela negara', exact: true }).click();
  await expect(page).toHaveURL(/#\/kartu\?dek=materi-bela-negara/);
  await expect(page.getByRole('button', { name: 'Pelajari Bela negara' })).toBeVisible();
});

test('Kisi-kisi SKD: a practice set for one sub-material, from figures drawn by the app', async ({ page }) => {
  await page.goto('#/kisi?sub=TIU');
  const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Serial gambar', level: 3 }) });
  await card.getByRole('button', { name: 'Latihan 10 soal' }).click();
  await page.waitForURL(/#\/sets\//);
  await expect(page.getByRole('heading', { name: /Latihan TIU figural serial gambar/ })).toBeVisible();
});
