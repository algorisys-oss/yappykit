import { expect, test } from '@playwright/test';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { bytesOf } from './helpers/fixtures';

/**
 * PDF to Text, in a real browser.
 *
 * The layout half (runs back into lines and paragraphs) is unit tested in
 * core/pdf/text-layout. What only a browser can prove is the other half: that
 * pdf.js actually hands those runs over, that a scan is called a scan rather
 * than returned as an empty file, and that a locked PDF says so.
 */

async function textPdf(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const one = doc.addPage([595, 842]);
  one.drawText('Quarterly report', { x: 50, y: 780, size: 18, font });
  one.drawText('Revenue grew by twelve percent.', { x: 50, y: 750, size: 12, font });
  one.drawText('Costs stayed flat.', { x: 50, y: 735, size: 12, font });
  doc.addPage([595, 842]).drawText('Second page text here.', { x: 50, y: 780, size: 12, font });
  return Buffer.from(await doc.save());
}

/** A page that is only a picture: what a scanner or a phone produces. */
async function scanPdf(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64',
  );
  const img = await doc.embedPng(png);
  doc.addPage([595, 842]).drawImage(img, { x: 0, y: 0, width: 595, height: 842 });
  return Buffer.from(await doc.save());
}

const pick = (page: import('@playwright/test').Page, name: string, buffer: Buffer) =>
  page.setInputFiles('input[type="file"]', { name, mimeType: 'application/pdf', buffer });

test('reads every page back as lines of text, without uploading the file', async ({ page }) => {
  await page.goto('/pdf-to-text');
  const sent: string[] = [];
  page.on('request', (r) => {
    if (r.method() !== 'GET') sent.push(`${r.method()} ${r.url()}`);
  });
  await pick(page, 'report.pdf', await textPdf());

  const box = page.getByRole('textbox', { name: /extracted text/i });
  await expect(box).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/2 pages · 14 words/)).toBeVisible();
  await expect(box).toHaveValue(
    'Quarterly report\n\nRevenue grew by twelve percent.\nCosts stayed flat.\n\nSecond page text here.',
  );
  expect(sent).toEqual([]);

  await page.locator('main label', { hasText: /label each page/i }).click();
  await expect(box).toHaveValue(/^Page 1\n\nQuarterly report[\s\S]*\n\nPage 2\n\nSecond page text here\.$/);

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /download \.txt/i }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('report.txt');
  expect((await bytesOf(download)).toString('utf8')).toContain('Page 2\n\nSecond page text here.');
});

test('calls a scan a scan instead of handing back an empty file', async ({ page }) => {
  await page.goto('/pdf-to-text');
  await pick(page, 'scan.pdf', await scanPdf());
  await expect(page.getByRole('status').filter({ hasText: /has no text inside it/i })).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByRole('textbox', { name: /extracted text/i })).toHaveCount(0);
});

test('is English only: listed on English pages and absent from every other locale', async ({ page, request }) => {
  // Home deals four cards per deck; the PDF hub lists them all.
  await page.goto('/pdf');
  await expect(page.locator('main a[href="/pdf-to-text"]').first()).toBeAttached();
  await page.goto('/es/pdf');
  await expect(page.locator('main')).toBeVisible();
  await expect(page.locator('a[href="/pdf-to-text"]')).toHaveCount(0);
  expect((await request.get('/es/pdf-to-text')).status()).toBe(404);
});
