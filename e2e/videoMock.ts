import { readFileSync } from 'node:fs';
import { expect, type BrowserContext, type Page } from '@playwright/test';

/**
 * Video Pembahasan in Tips & Trik TIU (#177). The MP4 lives in Supabase Storage; here a tiny WebM
 * of the same length (Deret Angka's) stands in for every TIU video (Playwright's Chromium has no H.264), so the test checks the
 * player, never the real file or the real quota.
 */
const MP4 = /\.supabase\.co\/storage\/v1\/object\/public\/video\/tiu-[a-z-]+\.v\d+\.mp4$/;
const WEBM = readFileSync('e2e/media/video.webm');

/** Answers like Supabase Storage: byte ranges (206), which seeking into a part not yet downloaded needs. */
export async function fakeVideo(page: Page | BrowserContext): Promise<string[]> {
  const asked: string[] = [];
  await page.route(MP4, (route) => {
    asked.push(route.request().url());
    const m = /bytes=(\d+)-(\d*)/.exec(route.request().headers().range ?? '');
    if (!m) return route.fulfill({ status: 200, contentType: 'video/webm', headers: { 'accept-ranges': 'bytes' }, body: WEBM });
    const from = +m[1],
      to = m[2] ? Math.min(+m[2], WEBM.length - 1) : WEBM.length - 1;
    return route.fulfill({
      status: 206,
      contentType: 'video/webm',
      headers: { 'accept-ranges': 'bytes', 'content-range': `bytes ${from}-${to}/${WEBM.length}` },
      body: WEBM.subarray(from, to + 1),
    });
  });
  return asked;
}

/** A link to a TIU video was followed: the player is in view, nothing downloaded, and Play starts at "Cara cepat". */
export async function playsFromCaraCepat(page: Page) {
  await expect(page).toHaveURL(/#\/trik\?topik=.+&bab=Cara%20cepat$/);
  const card = page.getByRole('region', { name: 'Video pembahasan' });
  const video = card.locator('video');
  await expect(video).toBeInViewport({ ratio: 0.9 });
  const chapter = card.getByRole('button', { name: /^\d:\d\d Cara cepat$/ });
  await expect(chapter).toHaveAttribute('aria-current', 'true');
  expect(await video.getAttribute('src')).toBeNull();
  const [m, s] = (await chapter.innerText()).split(' ')[0].split(':').map(Number);
  await card.getByRole('button', { name: /^Putar video .+ dari bab Cara cepat, / }).click();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThanOrEqual(m * 60 + s);
  expect(await video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeLessThan(m * 60 + s + 15);
}
