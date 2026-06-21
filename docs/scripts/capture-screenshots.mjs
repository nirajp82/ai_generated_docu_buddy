/**
 * Capture DocuBuddy UI screenshots for documentation.
 * Requires: API on :5086, web on :5173, valid OpenRouter key, sample PDF optional.
 *
 * Usage: npx playwright install chromium && node docs/scripts/capture-screenshots.mjs
 */
import { chromium } from 'playwright';
import { existsSync, mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '..', 'screenshots');
const publicOutDir = path.join(__dirname, '..', '..', 'web', 'public', 'docs', 'screenshots');
const baseUrl = 'http://localhost:5173';
const samplePdf = process.env.DOCUBUDDY_SAMPLE_PDF ?? 'C:\\Users\\admin\\Downloads\\1.pdf';

mkdirSync(outDir, { recursive: true });
mkdirSync(publicOutDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });

async function shot(name) {
  const file = `${name}.png`;
  await page.screenshot({ path: path.join(outDir, file) });
  await page.screenshot({ path: path.join(publicOutDir, file) });
  console.log(`Saved ${file}`);
}

await page.goto(baseUrl, { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
await shot('01-welcome');

const fileInput = page.locator('input[type="file"]');
if (existsSync(samplePdf) && (await fileInput.count()) > 0) {
  await fileInput.setInputFiles(samplePdf);
  await page.waitForSelector('[aria-label="Collapse Source"]', { timeout: 120000 });
  await page.waitForTimeout(800);
  await shot('02-workspace');

  await page.locator('[aria-label="Collapse Source"]').click();
  await page.waitForTimeout(400);
  await page.locator('[aria-label="Collapse Insights"]').click();
  await page.waitForTimeout(400);
  await shot('03-collapsed-panels');

  const restore = page.locator('[aria-label="Restore all panels"]');
  if (await restore.count()) {
    await restore.click();
    await page.waitForTimeout(600);
  }
}

await page.goto(baseUrl, { waitUntil: 'networkidle' });
await page.locator('[aria-label="Settings"]').click();
await page.waitForTimeout(600);
await shot('04-settings');
await page.keyboard.press('Escape');

await page.goto(`${baseUrl}/models`, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await shot('05-model-comparison');

await browser.close();
console.log('Done.');
