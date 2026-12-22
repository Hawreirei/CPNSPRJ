import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';

/**
 * Video Pembahasan in Tips & Trik TIU (#177). The MP4 lives in Supabase Storage; here a tiny WebM
 * of the same length stands in for it (Playwright's Chromium has no H.264), so the test checks the
 * player, never the real file or the real quota.
 */
const MP4 = /\.supabase\.co\/storage\/v1\/object\/public\/video\/tiu-deret-angka\.v\d+\.mp4$/;
const WEBM = readFileSync('e2e/media/video.webm');

/** Answers like Supabase Storage: byte ranges (206), which seeking into a part not yet downloaded needs. */
export async function fakeVideo(page: Page): Promise<string[]> {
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
