// Prints the HTML of scripts/mini-set/build.ts to PDF with Chromium (Playwright). See build.ts.
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

const HTML = 'node_modules/.tmp/mini-set/mini-skd.html';
const PDF = 'docs/mini-set-skd/Mini-SKD-SKORIN.pdf';

const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
try {
  const page = await browser.newPage();
  await page.goto(`file://${resolve(HTML)}`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  mkdirSync('docs/mini-set-skd', { recursive: true });
  await page.pdf({ path: PDF, preferCSSPageSize: true, printBackground: true, tagged: true, outline: false });
  console.log(PDF);
} finally {
  await browser.close();
}
