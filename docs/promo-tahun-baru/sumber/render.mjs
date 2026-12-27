/**
 * Menyimpan setiap gambar di gambar.html sebagai PNG di ../gambar/.
 * Jalankan: node docs/promo-tahun-baru/sumber/render.mjs
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const berkas = (p) => fileURLToPath(new URL(p, import.meta.url));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 2000 }, deviceScaleFactor: 1 });
await page.goto(`file://${berkas('./gambar.html')}`);
await page.evaluate(() => document.fonts.ready);
for (const el of await page.$$('.a')) {
  const id = await el.getAttribute('id');
  // Yang keluar dari margin gambar, atau kaki gambar yang menempel ke isi di atasnya, dilaporkan.
  const cacat = await el.evaluate((a) => {
    const kotak = a.getBoundingClientRect();
    const tepi = parseFloat(getComputedStyle(a).paddingLeft) - 12;
    const bawah = parseFloat(getComputedStyle(a).paddingBottom);
    const isi = [...a.querySelectorAll(':scope > :not(.hias), :scope > :not(.hias) *')].filter(
      (e) => !e.closest('.hias, .shot, .kartu svg') && getComputedStyle(e).display !== 'inline',
    );
    const keluar = isi.filter((e) => {
      const r = e.getBoundingClientRect();
      return r.left < kotak.left + tepi - 8 || r.right > kotak.right - tepi || r.bottom > kotak.bottom - bawah + 2;
    });
    const kartu = [...a.querySelectorAll('.kartu')].filter((k) => k.scrollWidth > k.clientWidth + 1);
    const kaki = a.querySelector('.kaki');
    const jarak = kaki ? kaki.firstElementChild.getBoundingClientRect().top - kaki.previousElementSibling.getBoundingClientRect().bottom : 99;
    return [
      ...keluar.map((e) => `keluar margin: ${e.textContent.trim().slice(0, 30)}`),
      ...kartu.map((k) => `kartu luber: ${k.textContent.slice(0, 30)}`),
      ...(jarak < 30 ? [`kaki terlalu rapat (${jarak})`] : []),
    ];
  });
  await el.screenshot({ path: berkas(`../gambar/${id}.png`) });
  console.log(id, cacat.length ? cacat.join('; ') : 'ok');
  if (cacat.length) process.exitCode = 1;
}
await browser.close();
