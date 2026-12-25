import type { Page } from '@playwright/test';
import { addGeminiKey, expect, seriousViolations, test } from './fixtures';
import { CHANGELOG } from '../src/data/changelog';
import pkg from '../package.json' with { type: 'json' };

const TITLE = 'Apa yang baru';

/** The stored settings with `lastSeenVersion` replaced (or removed with null), as an older version would have left them. */
const setLastSeen = (page: Page, version: string | null) =>
  page.evaluate(async (v) => {
    const open = indexedDB.open('cpns-skd-builder');
    const db: IDBDatabase = await new Promise((r) => (open.onsuccess = () => r(open.result)));
    const store = () => db.transaction('meta', 'readwrite').objectStore('meta');
    const row = await new Promise<{ value?: Record<string, unknown> } | undefined>((r) => {
      const req = store().get('settings');
      req.onsuccess = () => r(req.result);
    });
    const value = { ...row?.value };
    if (v === null) delete value.lastSeenVersion;
    else value.lastSeenVersion = v;
    await new Promise((r) => (store().put({ key: 'settings', value }).onsuccess = r));
    db.close();
  }, version);

test('a new profile does not see "Apa yang baru", even once it has data', async ({ page }) => {
  await page.goto('#/');
  await expect(page.getByRole('heading', { level: 1, name: /ambang batas/ })).toBeVisible();
  await addGeminiKey(page);
  await page.goto('#/');
  await expect(page.getByRole('main').getByRole('link', { name: 'Buat soal', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: TITLE })).toHaveCount(0);
});

test('data from an older version shows a small "Apa yang baru" button; its notes open on click and are shown once', async ({ page }) => {
  await addGeminiKey(page);
  // Data from before version numbers: no version seen.
  await setLastSeen(page, null);
  await page.goto('#/');
  await page.reload();
  const button = page.getByRole('button', { name: TITLE });
  const notes = page.getByRole('dialog', { name: TITLE });
  const loaded = page.getByRole('main').getByRole('link', { name: 'Buat soal', exact: true });
  await expect(button).toBeVisible();
  // Only the button until it is clicked.
  await expect(notes).toHaveCount(0);
  await expect(page.getByText(CHANGELOG[0].items[0])).toHaveCount(0);

  await button.click();
  await expect(notes.getByRole('heading', { name: `Versi ${pkg.version}`, exact: true })).toBeVisible();
  await expect(notes.getByText(CHANGELOG[0].items[0])).toBeVisible();
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    expect(await seriousViolations(page), colorScheme).toEqual([]);
  }

  // Closing the notes puts the button away, also after a reload.
  await notes.getByRole('button', { name: 'Tutup' }).click();
  await expect(notes).toHaveCount(0);
  await expect(button).toHaveCount(0);
  await page.reload();
  await expect(loaded).toBeVisible();
  await expect(button).toHaveCount(0);

  // A version seen before this one brings it back, with only what came after; Escape closes it too.
  await setLastSeen(page, CHANGELOG[1].version);
  await page.reload();
  await button.click();
  await expect(notes.getByRole('heading', { level: 3 })).toHaveText([`Versi ${pkg.version}`]);
  await page.keyboard.press('Escape');
  await expect(button).toHaveCount(0);

  // The full history is in Bantuan; going there from the notes counts as having read them.
  await setLastSeen(page, '0.9.0');
  await page.reload();
  await button.click();
  await notes.getByRole('link', { name: 'Riwayat perubahan' }).click();
  await expect(page).toHaveURL(/#\/help\?bagian=perubahan$/);
  const history = page.getByRole('region', { name: 'Riwayat perubahan' });
  await expect(history).toBeInViewport();
  await expect(history.getByRole('heading', { name: new RegExp(`^Versi ${pkg.version.replace(/\./g, '\\.')}`) })).toBeVisible();
  await page.goto('#/');
  await expect(loaded).toBeVisible();
  await expect(button).toHaveCount(0);

  // Data that has seen a later version shows nothing.
  await setLastSeen(page, '99.0.0');
  await page.reload();
  await expect(loaded).toBeVisible();
  await expect(button).toHaveCount(0);
});

test('Pengaturan shows the version and its commit, and links to the history', async ({ page }) => {
  await page.goto('#/settings');
  const about = page.locator('section', { has: page.getByRole('heading', { name: 'Tentang aplikasi' }) });
  await expect(about).toContainText(new RegExp(`Versi ${pkg.version.replace(/\./g, '\\.')} \\(\\w+\\), dibuat `));
  await about.getByRole('link', { name: 'Riwayat perubahan' }).click();
  await expect(page.getByRole('region', { name: 'Riwayat perubahan' })).toBeInViewport();
});
