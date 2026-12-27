// Draws the two 1024 x 1024 (the largest Lynk.id takes) product pictures for Lynk.id (docs/jual-di-lynk.md) from the printed PDF.
// Needs pdftoppm (poppler) for the page previews. Run after cetak.mjs: node scripts/mini-set/gambar.mjs
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

const DIR = 'docs/mini-set-skd';
const TMP = 'node_modules/.tmp/mini-set';
mkdirSync(TMP, { recursive: true });

/** One page of the PDF as a data URI. */
const halaman = (n) => {
  execFileSync('pdftoppm', ['-r', '170', '-f', String(n), '-l', String(n), '-singlefile', '-png', `${DIR}/Mini-SKD-SKORIN.pdf`, `${TMP}/hal-${n}`]);
  return `data:image/png;base64,${readFileSync(`${TMP}/hal-${n}.png`).toString('base64')}`;
};
const logo = (name) => readFileSync(`public/${name}.svg`, 'utf8');
const font = `data:font/woff2;base64,${readFileSync(resolve('public/fonts/plus-jakarta-sans-latin-wght-normal.woff2')).toString('base64')}`;

/** A made-up answer sheet, as on the cover of the PDF. */
const lembar = [1, 3, 0, 2].map((k) => `<div>${['A', 'B', 'C', 'D', 'E'].map((l, i) => (i === k ? '<i class="on"></i>' : `<i>${l}</i>`)).join('')}</div>`).join('');

const css = `@font-face{font-family:PJS;font-weight:200 800;src:url(${font}) format('woff2')}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1080px;overflow:hidden;position:relative;font-family:PJS;font-weight:600}
.logo svg{display:block;height:auto}
h1,h2{font-weight:800}`;

const sampul = `<style>${css}
body{background:#2259BD;color:#fff;padding:76px 80px}
.logo svg{width:280px}
h1{font-size:236px;line-height:.88;letter-spacing:-.05em;margin:74px 0 0 -10px}
p{font-size:50px;line-height:1.24;letter-spacing:-.015em;margin-top:46px;font-weight:700}
.lembar{position:absolute;left:80px;bottom:-62px;display:grid;gap:26px}
.lembar div{display:flex;gap:26px}
.lembar i{font-style:normal;width:124px;height:124px;border-radius:50%;border:5px solid rgba(255,255,255,.4);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:44px;color:rgba(255,255,255,.4)}
.lembar i.on{background:#FFC93C;border-color:#FFC93C}
.bulat{position:absolute;right:-150px;top:-150px;width:500px;height:500px;border-radius:50%;background:#FFC93C}
.isi{position:absolute;right:-1px;bottom:80px;background:#fff;color:#0B1B45;border-radius:36px 0 0 36px;padding:30px 54px 32px 40px;font-size:35px;line-height:1.36;font-weight:700}
</style><div class="bulat"></div><div class="logo">${logo('logo-skorin-putih')}</div>
<h1>Mini<br>SKD</h1><p>30 soal HOTS CPNS,<br>kunci, dan pembahasan</p>
<div class="lembar">${lembar.split('</div>').slice(0, 2).join('</div>')}</div></div>
<div class="isi">10 TWK<br>10 TIU<br>10 TKP</div>`;

const isi = () => `<style>${css}
body{background:#EEF3FD;color:#0B1B45;padding:70px 76px}
.logo svg{width:210px}
h2{font-size:70px;line-height:1.06;letter-spacing:-.035em;margin-top:44px}
p{font-size:33px;line-height:1.4;color:#5B6B8C;margin-top:20px}
img{position:absolute;width:560px;border-radius:14px;border:2px solid #DCE6FA;background:#fff}
.a{left:76px;top:474px}
.b{left:500px;top:560px;width:640px}
</style><div class="logo">${logo('logo-skorin')}</div>
<h2>Setiap jebakan<br>ada penjelasannya.</h2><p>PDF 20 halaman A4, siap cetak atau dibuka di HP.</p>
<img class="a" src="${halaman(9)}"><img class="b" src="${halaman(16)}">`;

const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1024 / 1080 });
  for (const [nama, html] of [
    ['lynk-1-sampul', sampul],
    ['lynk-2-isi', isi()],
  ]) {
    await page.setContent(`<!doctype html><html lang="id"><meta charset="utf-8"><body>${html}</body></html>`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${DIR}/${nama}.png` });
    console.log(`${DIR}/${nama}.png`);
  }
} finally {
  await browser.close();
}
