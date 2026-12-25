import { expect, seriousViolations, test } from './fixtures';
import { fakeVideo } from './videoMock';

/** Video Pembahasan in Tips & Trik TIU (#177) and Pola Jawaban TWK & TKP. */

test('a question type with a video: poster first and nothing downloaded, then chapters, speed, the script', async ({ page }) => {
  const asked = await fakeVideo(page);
  await page.goto('#/trik?topik=Deret%20Angka');
  const card = page.getByRole('region', { name: 'Video pembahasan' });
  await expect(card).toContainText('1:50 · 10,7 MB · tanpa suara narasi');
  const video = card.locator('video');
  await expect(video).toHaveAttribute('poster', /video\/tiu-deret-angka\.jpg$/);
  await expect(video).toHaveAttribute('preload', 'none');
  expect((await page.request.get('video/tiu-deret-angka.jpg')).ok()).toBe(true);
  await expect(card.getByRole('button', { name: 'Putar video Deret Angka, 1 menit 50 detik' })).toBeVisible();
  // Waiting a moment on the page does not fetch the video.
  await page.waitForTimeout(500);
  expect(asked).toEqual([]);

  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await seriousViolations(page), scheme).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: 'light' });

  // A chapter starts the video there.
  const chapters = card.getByRole('list', { name: 'Bab video' });
  await expect(chapters.getByRole('button')).toHaveText(['0:00 Hook', '0:12 Kenali', '0:24 Cara cepat', '0:58 Trik lain', '1:23 Jebakan', '1:39 Penutup']);
  await chapters.getByRole('button', { name: /Trik lain/ }).click();
  await expect.poll(() => asked.length).toBeGreaterThan(0);
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThanOrEqual(58.1);
  await expect(chapters.getByRole('button', { name: /Trik lain/ })).toHaveAttribute('aria-current', 'true');
  await expect(video).toHaveAttribute('controls', '');
  // Then another chapter jumps back, without fetching a second time from scratch.
  await chapters.getByRole('button', { name: /Kenali/ }).click();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeLessThan(24.7);
  await expect(chapters.getByRole('button', { name: /Kenali/ })).toHaveAttribute('aria-current', 'true');

  await card.getByLabel('Kecepatan').selectOption({ label: '1,5×' });
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.playbackRate)).toBe(1.5);

  // The script: what each chapter writes, for those who cannot play it.
  await card.getByText('Baca naskah').click();
  await expect(card.getByText('Selisih berikutnya 9 + 2 = 11, jadi 28 + 11 = 39. Sekitar 20 detik.')).toBeVisible();
  await expect(card.getByText(/Contoh pengecoh di soal tadi: 37 = 28 \+ 9 salah/)).toBeVisible();

  // Strategi umum, not a question type, has its own video at the top of the page.
  await page
    .getByRole('link', { name: /^Strategi umum/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { name: 'Strategi umum', level: 2 })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Video pembahasan' }).getByRole('button', { name: /^Putar video Strategi umum, / })).toBeVisible();
});

test('Pola Jawaban: each topic shows its own video under the scoring, with its own chapters and script', async ({ page }) => {
  const asked = await fakeVideo(page);
  await page.goto('#/pola?topik=Nasionalisme');
  const card = page.getByRole('region', { name: 'Video pembahasan' });
  await expect(card.locator('video')).toHaveAttribute('poster', /video\/twk-nasionalisme\.jpg$/);
  await expect(card.getByRole('button', { name: /^Putar video Nasionalisme, / })).toBeVisible();
  await expect(card.getByRole('list', { name: 'Bab video' }).getByRole('button')).toHaveText([/ Hook$/, / Kenali$/, / Ciri jawaban$/, / Bentuk lain$/, / Jebakan$/, / Penutup$/]);
  await card.getByText('Baca naskah').click();
  await expect(card.getByText('Jawaban: opsi D.')).toBeVisible();
  expect(asked).toEqual([]);
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await seriousViolations(page), scheme).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: 'light' });

  await page
    .getByRole('link', { name: /Pelayanan Publik$/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { name: /Pelayanan Publik$/, level: 2 })).toBeVisible();
  // TKP: the script gives the score-5 option, not a single right answer.
  await expect(card.locator('video')).toHaveAttribute('poster', /video\/tkp-pelayanan-publik\.jpg$/);
  await card.getByText('Baca naskah').click();
  await expect(card.getByText('Nilai 5: opsi D.')).toBeVisible();
  expect(asked).toEqual([]);

  await page
    .getByRole('link', { name: /Profesionalisme$/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { name: /Profesionalisme$/, level: 2 })).toBeVisible();
  await expect(card.locator('video')).toHaveAttribute('poster', /video\/tkp-profesionalisme\.jpg$/);
  await card.getByText('Baca naskah').click();
  await expect(card.getByText('Nilai 5: opsi C.')).toBeVisible();
  expect(asked).toEqual([]);

  // The last topic of the grid has its own video too: every Pola Jawaban topic now does.
  await page
    .getByRole('link', { name: /Anti Radikalisme$/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { name: /Anti Radikalisme$/, level: 2 })).toBeVisible();
  await expect(card.locator('video')).toHaveAttribute('poster', /video\/tkp-anti-radikalisme\.jpg$/);
  await card.getByText('Baca naskah').click();
  await expect(card.getByText('Nilai 5: opsi E.')).toBeVisible();
  expect(asked).toEqual([]);
});

test('offline, the video says it needs a connection and the script stays; back online, it plays', async ({ page, context }) => {
  const asked = await fakeVideo(page);
  await page.goto('#/trik?topik=Deret%20Angka');
  const card = page.getByRole('region', { name: 'Video pembahasan' });
  await expect(card.getByRole('button', { name: /^Putar video/ })).toBeVisible();
  await context.setOffline(true);
  await expect(card).toContainText('Butuh koneksi internet untuk memutar video.');
  await expect(card.getByRole('button', { name: /^Putar video/ })).toHaveCount(0);
  await expect(card.getByRole('button', { name: 'Layar penuh' })).toBeDisabled();
  await card.getByText('Baca naskah').click();
  await expect(card.getByText('Tipe KILAT: target 35 detik per soal.')).toBeVisible();
  await context.setOffline(false);
  await card.getByRole('button', { name: /^Putar video/ }).click();
  await expect.poll(() => asked.length).toBeGreaterThan(0);
});

test('Materi → Video Pembahasan: every video per sub-test, what was watched, and no player code or posters', async ({ page }) => {
  await fakeVideo(page);
  const loaded: string[] = [];
  page.on('request', (r) => loaded.push(r.url()));
  await page.goto('#/');
  await page.getByRole('link', { name: 'Video Pembahasan' }).click();
  await expect(page.getByRole('heading', { name: 'Video Pembahasan', level: 1 })).toBeVisible();
  await expect(page.getByText('0 dari 28 video sudah ditonton')).toBeVisible();
  const tiu = page.getByRole('region', { name: /^TIU/ });
  await expect(tiu.getByRole('listitem')).toHaveCount(17);
  await expect(page.getByRole('region', { name: /^TWK/ }).getByRole('listitem')).toHaveCount(5);
  await expect(page.getByRole('region', { name: /^TKP/ }).getByRole('listitem')).toHaveCount(6);
  await page.waitForLoadState('networkidle');
  expect(loaded.filter((u) => /\/video-[\w-]+\.js|\.jpg$/.test(u))).toEqual([]);

  // Watched for a while, then left: the list says how far.
  const row = tiu.getByRole('link', { name: /Deret Angka/ });
  await row.click();
  await expect(page).toHaveURL(/#\/trik\?topik=Deret%20Angka&bab=Hook$/);
  const card = page.getByRole('region', { name: 'Video pembahasan' });
  const video = card.locator('video');
  await expect(video).toBeInViewport({ ratio: 0.9 });
  await card.getByRole('button', { name: /Trik lain/ }).click();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(58.5);
  await page.goBack();
  await expect(row).toContainText(/Ditonton sampai (0:5[89]|1:0\d)/);

  // To the end: marked as watched, also after a reload.
  await row.click();
  await card.getByRole('button', { name: /Penutup/ }).click();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(99);
  await video.evaluate((v: HTMLVideoElement) => void (v.currentTime = v.duration - 1));
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.ended)).toBe(true);
  await page.goto('#/video');
  await page.reload();
  await expect(row).toContainText('Sudah ditonton');
  await expect(page.getByText('1 dari 28 video sudah ditonton')).toBeVisible();
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await seriousViolations(page), scheme).toEqual([]);
  }
});
