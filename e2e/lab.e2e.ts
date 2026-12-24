import { expect, seriousViolations, test } from './fixtures';

test('Lab Pola makes a question of the chosen kind, traces its rules, and turns it into practice', async ({ page }) => {
  await page.goto('#/lab');
  await expect(page.getByRole('heading', { name: 'Lab Pola' })).toBeVisible();
  // A series recipe at sulit: a question appears at once, no API key needed.
  await page.getByRole('button', { name: /^Deret orbit/ }).click();
  await page.getByRole('button', { name: 'Sulit', exact: true }).click();
  await expect(page.getByRole('button', { name: /^A / })).toBeVisible();
  await page.getByRole('button', { name: /^A / }).click();
  await expect(page.getByText(/^Pembahasan/)).toBeVisible();

  // Telusuri pola: step to the "?", which then shows the answer's picture.
  await page.getByText('Telusuri pola').click();
  const step = page.getByText(/^Langkah \d+ dari \d+/);
  await expect(step).toHaveText(/^Langkah 1 dari/);
  for (let i = 0; i < 8 && !(await step.textContent())?.includes('tanda tanya'); i++) await page.getByRole('button', { name: 'Berikutnya →' }).click();
  await expect(step).toContainText('tanda tanya');

  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await seriousViolations(page), scheme).toEqual([]);
  }

  // Curved pictures: a lock of hair or a feather turning, then rules carried over from one shape to another.
  await page.getByRole('button', { name: /^Deret rambut dan bulu/ }).click();
  await expect(page.getByRole('img', { name: /^1: (Rambut|Bulu): arah tumbuh .*tanda tanya/ })).toBeVisible();
  await page.getByRole('button', { name: /^E / }).click();
  await expect(page.getByText(/^Pembahasan/)).toBeVisible();
  await page.getByRole('button', { name: /^Analogi Figural/ }).click();
  await page.getByRole('button', { name: /^Analogi lintas bentuk/ }).click();
  await expect(page.getByRole('img', { name: /^(Rambut|Spiral|Bulu): .* berbanding .*tanda tanya$/ })).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);

  // Matrices of four and six boxes, as the newest grid allows: two rows, the "?" last.
  await page.getByRole('button', { name: /^Matriks Figural/ }).click();
  await page.getByRole('button', { name: /^Matriks 2 × 2/ }).click();
  await expect(page.getByRole('img', { name: /^Baris 1: [^.]*; [^.;]*\. Baris 2: [^.]*; tanda tanya$/ })).toBeVisible();
  await page.getByRole('button', { name: /^Matriks 2 × 3/ }).click();
  await expect(page.getByRole('img', { name: /^Baris 1: [^.]*; [^.]*; [^.;]*\. Baris 2: .*; tanda tanya$/ })).toBeVisible();

  // Cubes: another topic, another recipe, outside the newest grid and marked so.
  await expect(page.getByRole('button', { name: /^Ruang dan Kubus/ })).toContainText('di luar kisi-kisi');
  await page.getByRole('button', { name: /^Ruang dan Kubus/ }).click();
  await expect(page.getByText(/^Ruang dan Kubus tidak disebut di kisi-kisi SKD terbaru/)).toBeVisible();
  await page.getByRole('button', { name: /^Sisi berhadapan/ }).click();
  await expect(page.getByRole('img', { name: /^Gambar 1: Kubus/ })).toBeVisible();

  // Number tables: a 3 × 3 table read by rows or columns, with plain number options.
  // Still at sulit, where the "?" may be a starting number (any cell of the last row or column)
  // instead of the result in the corner: three rows of numbers, one cell of them the "?".
  await page.getByRole('button', { name: /^Tabel Angka/ }).click();
  const row = String.raw`(?:\d+|tanda tanya); (?:\d+|tanda tanya); (?:\d+|tanda tanya)`;
  const table = new RegExp(String.raw`^(?=.*tanda tanya)(?!.*tanda tanya.*tanda tanya)Baris 1: ${row}\. Baris 2: ${row}\. Baris 3: ${row}$`);
  await expect(page.getByRole('img', { name: table })).toBeVisible();
  await page.getByRole('button', { name: /^A \d+$/ }).click();
  await expect(page.getByText(/^Aturan setiap (baris|kolom):/)).toBeVisible();

  // Ten questions of that kind as a practice set, made on the device.
  await page.getByRole('button', { name: 'Latihan 10 soal jenis ini' }).click();
  await page.waitForURL(/#\/simulation\?set=/);
  await page.getByRole('button', { name: 'Mulai latihan' }).click();
  await expect(page.getByText('Soal 1', { exact: true })).toBeVisible();
});
