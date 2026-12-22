import { expect, seriousViolations, test } from './fixtures';
import { fakeVideo } from './videoMock';

test('on a 360 px phone the 16:9 video fits, says how to fill the screen, and goes full screen', async ({ page }) => {
  await fakeVideo(page);
  await page.goto('#/trik?topik=Deret%20Angka');
  const card = page.getByRole('region', { name: 'Video pembahasan' });
  const video = card.locator('video');
  await expect(video).toBeVisible();
  const box = (await video.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(360);
  expect(Math.round((box.width / box.height) * 9)).toBe(16);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  // Held upright with a touch screen: the hint to turn the phone.
  await expect(card.getByText('Di HP: tekan Layar penuh, lalu miringkan HP supaya video memenuhi layar.')).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);

  await card.getByRole('button', { name: 'Layar penuh' }).tap();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.tagName)).toBe('VIDEO');
  await page.evaluate(() => document.exitFullscreen());
  await expect.poll(() => page.evaluate(() => document.fullscreenElement)).toBeNull();
});
