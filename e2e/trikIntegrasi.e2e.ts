import { expect, keyAndSet, KEY, seriousViolations, test } from './fixtures';
import { fakeVideo, playsFromCaraCepat } from './videoMock';

test('Tips & Trik TIU where learning happens: explanations, Tanya AI, Laporan Skor, Buku Kesalahan, Kamus', async ({ page, gemini }) => {
  await keyAndSet(page);
  // The clock is ours, so a question can take two and a half minutes without waiting for them.
  await page.clock.install();
  await page.getByRole('link', { name: 'Mulai latihan ujian' }).click();
  await page.getByRole('radio', { name: /Latihan/ }).click();
  await page.getByRole('checkbox', { name: /semua topik TWK/ }).uncheck();
  await page.getByRole('checkbox', { name: /semua topik TKP/ }).uncheck();
  await page.getByRole('button', { name: 'Mulai latihan' }).click();
  await page.waitForURL(/#\/practice\//);

  // Slow and wrong: the explanation offers the type's first trick, with the time against the target.
  await expect(page.getByText('Soal 1', { exact: true })).toBeVisible();
  await page.clock.fastForward('02:30');
  await page.keyboard.press('b');
  const card = page.getByRole('complementary', { name: 'Trik cepat' });
  await expect(card).toContainText(/^Trik cepat: /);
  // Picture questions carry their own key, so the answer may be right: slow is enough for the card.
  await expect(card).toContainText(/(Anda memakai|Jawaban tepat, tetapi memakai) 2 menit 3\d detik; target tipe ini \d+ detik\./);
  await expect(card.getByRole('link', { name: /^Lihat \d+ trik .+ \(tab baru\)$/ })).toHaveAttribute('href', /#\/trik\?topik=/);
  expect(await seriousViolations(page)).toEqual([]);
  // The type's video, in a new tab, ready at the quick way (#180).
  await fakeVideo(page.context());
  const popup = page.waitForEvent('popup');
  await card.getByRole('link', { name: /^Tonton video \(1:\d\d\) \(tab baru\)$/ }).click();
  const tab = await popup;
  await playsFromCaraCepat(tab);
  await tab.close();

  // "Beri trik cepat" sends the type's written tricks along, so the tutor explains the same ones.
  await page.getByRole('button', { name: 'Tanya AI' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Beri trik cepat' }).click();
  await expect(dialog.getByText(/^Penjelasan uji 1/)).toBeVisible();
  expect(gemini.tutorPrompts[0]).toMatch(/Trik tertulis untuk tipe soal .+ \(Tips & Trik TIU di aplikasi\):\nUrutan kerja: /);
  expect(gemini.tutorPrompts[0]).toContain('Trik 1, "');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);

  // In time: right needs nothing more; wrong gets the trick and the target, but no "you took".
  await page.getByRole('button', { name: 'Berikutnya →' }).click();
  await expect(page.getByText('Soal 2', { exact: true })).toBeVisible();
  await page.keyboard.press(KEY.toLowerCase());
  await expect(page.getByText(/^(Benar\. \+5|Kurang tepat\.)/)).toBeVisible();
  if (await page.getByText('Benar. +5').isVisible()) await expect(page.getByRole('complementary', { name: 'Trik cepat' })).toHaveCount(0);
  else await expect(page.getByRole('complementary', { name: 'Trik cepat' })).toContainText(/Target tipe ini \d+ detik per soal\./);

  // Laporan Skor: each timed TIU type against its target; the slow one links to its tricks.
  await page.getByRole('button', { name: 'Selesai', exact: true }).click();
  await page.getByRole('button', { name: 'Lihat hasil', exact: true }).click();
  await page.waitForURL(/#\/results\//);
  const tempo = page.getByRole('region', { name: 'TIU: waktu per tipe soal' });
  // The slow type first: two questions of one type average out, so only its minutes are certain.
  await expect(tempo.getByRole('row').nth(1)).toContainText(/\d menit/);
  await expect(
    tempo
      .getByRole('row')
      .nth(1)
      .getByRole('link', { name: /^Pelajari trik / }),
  ).toHaveAttribute('href', /#\/trik\?topik=/);
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await seriousViolations(page), scheme).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: 'light' });
  await tempo
    .getByRole('row')
    .nth(1)
    .getByRole('link', { name: /^Video / })
    .click();
  await playsFromCaraCepat(page);

  // Buku Kesalahan: the trick is suggested once "Kehabisan waktu" or "Salah hitung" is picked.
  await page.goto('#/review');
  await page.getByRole('button', { name: 'Tampilkan jawaban' }).click();
  await expect(page.getByText(/^Pembahasan/).first()).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Trik cepat' })).toHaveCount(0);
  await expect(page.getByRole('note', { name: 'Saran trik' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Kehabisan waktu' }).click();
  const saran = page.getByRole('note', { name: 'Saran trik' });
  await expect(saran.getByRole('link', { name: /^Tonton video/ })).toHaveAttribute('href', /#\/trik\?topik=.+&bab=Cara%20cepat$/);
  await expect(saran).toContainText(/^Ada cara lebih cepat\. Tipe .+ punya \d+ trik\. Mulai dari ".+"\./);
  await page.getByRole('button', { name: 'Kehabisan waktu' }).click();
  await expect(saran).toHaveCount(0);

  // Kamus: a note marked "Trik" leads to the full tricks of its type.
  await page.goto('#/kamus?topik=Pasangan%20Bernilai%20Sama');
  await page.getByRole('link', { name: 'Trik lengkap di Tips & Trik TIU' }).first().click();
  await expect(page).toHaveURL(/#\/trik\?topik=Pasangan%20Bernilai%20Sama$/);
  await expect(page.getByRole('heading', { name: /Pasangan Bernilai Sama$/, level: 2 })).toBeVisible();
});
