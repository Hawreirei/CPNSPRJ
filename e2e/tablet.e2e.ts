import { expect, keyAndSet, test } from './fixtures';

test('on a tablet in portrait the set page shows the whole set name, with its buttons below it', async ({ page }) => {
  const setUrl = await keyAndSet(page);
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto('#/' + setUrl.split('#/')[1]);
  const name = page.getByRole('textbox', { name: 'Nama set (klik untuk mengganti)' });
  await expect(name).toBeVisible();
  // The name field shows its text in full: nothing scrolled out of view.
  expect(await name.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  const [field, download] = await Promise.all([name.boundingBox(), page.getByRole('button', { name: /Unduh PDF \/ Word/ }).boundingBox()]);
  expect(download!.y).toBeGreaterThan(field!.y + field!.height);
});

test('on the tablet icon menu the count of questions due sits on the corner of its icon, not over it', async ({ page }) => {
  const setUrl = await keyAndSet(page);
  // A finished exam with nothing answered puts its questions in the notebook, due today.
  await page.goto(`#/simulation?set=${setUrl.split('/').pop()}`);
  await page.getByRole('button', { name: 'Mulai ujian' }).click();
  await page.getByRole('button', { name: 'Selesai' }).click();
  await page.getByRole('button', { name: 'Kirim jawaban' }).click();
  await page.waitForURL(/#\/results\//);
  await page.setViewportSize({ width: 768, height: 1024 });
  const link = page.getByRole('navigation', { name: 'Menu utama' }).getByRole('link', { name: /^Buku Kesalahan \d+ soal untuk diulang hari ini$/ });
  await expect(link).toBeVisible();
  const [icon, badge] = await Promise.all([link.locator('svg').boundingBox(), link.locator('span.rounded-full').boundingBox()]);
  const overlap =
    Math.max(0, Math.min(icon!.x + icon!.width, badge!.x + badge!.width) - Math.max(icon!.x, badge!.x)) *
    Math.max(0, Math.min(icon!.y + icon!.height, badge!.y + badge!.height) - Math.max(icon!.y, badge!.y));
  expect(overlap / (icon!.width * icon!.height)).toBeLessThan(0.2);
});
