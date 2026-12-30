// Full-page screenshot, saved to ./temporary screenshots/screenshot-N[-label].png
// Usage: node screenshot.mjs http://localhost:3000 [label]
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const url = process.argv[2] ?? 'http://localhost:3000';
const label = (process.argv[3] ?? '').replace(/[^\w-]+/g, '-');

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(ROOT, 'temporary screenshots');

await mkdir(OUT_DIR, { recursive: true });
const used = (await readdir(OUT_DIR)).map((f) => Number(f.match(/^screenshot-(\d+)/)?.[1] ?? 0));
const next = Math.max(0, ...used) + 1;
const outFile = path.join(OUT_DIR, `screenshot-${next}${label ? `-${label}` : ''}.png`);

const browser = await puppeteer.launch();
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const response = await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
  if (response && !response.ok()) console.warn(`Warning: ${url} returned HTTP ${response.status()}`);
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.screenshot({ path: outFile, fullPage: true });
  console.log(`Saved ${outFile}`);
} finally {
  await browser.close();
}
