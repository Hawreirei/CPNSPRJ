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
