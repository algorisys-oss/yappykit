import { expect, test, type Page } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { deflateSync } from 'node:zlib';
import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';

/**
 * The form-upload tools, judged by the file the visitor downloads: JPG to PDF
 * under a limit, the signature resizer, and bulk QR codes. The unit tests
 * prove the arithmetic; only a browser proves the canvas, the worker and the
 * download agree with it.
 */

/** A real PNG. `pixel(x, y)` gives the RGB of each pixel. */
function png(w: number, h: number, pixel: (x: number, y: number) => [number, number, number]): Buffer {
  const table = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (b: Buffer) => {
    let c = 0xffffffff;
    for (const byte of b) c = table[(c ^ byte) & 0xff]! ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([len, body, sum]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const raw = Buffer.alloc(h * (1 + w * 3));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) raw.set(pixel(x, y), y * (1 + w * 3) + 1 + x * 3);
  }
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

/** Noise compresses to nothing, so it stands in for a detailed photo that is hard to fit. */
function noisy(w: number, h: number): Buffer {
  const noise = randomBytes(w * h * 3);
  return png(w, h, (x, y) => {
    const i = (y * w + x) * 3;
    return [noise[i]!, noise[i + 1]!, noise[i + 2]!];
  });
}

async function downloaded(page: Page, link: RegExp): Promise<{ name: string; bytes: Buffer }> {
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: link }).click()]);
  return { name: download.suggestedFilename(), bytes: await readFile(await download.path()) };
}

/** A JPEG's pixel size, from its first start-of-frame segment. */
function jpegSize(b: Buffer): { width: number; height: number } {
  let at = 2;
  while (at < b.length) {
    const marker = b[at + 1]!;
    const length = b.readUInt16BE(at + 2);
    if (marker >= 0xc0 && marker <= 0xc3) return { height: b.readUInt16BE(at + 5), width: b.readUInt16BE(at + 7) };
    at += 2 + length;
  }
  throw new Error('no SOF');
}

test.describe('JPG to PDF under 100 KB', () => {
  // Random noise is the worst case for the JPEG search: every probe re-encodes whole pages that never compress.
  test.describe.configure({ timeout: 120_000 });

  test('fits two detailed photos into one PDF under the limit, a page each', async ({ page }) => {
    await page.goto('/jpg-to-pdf-under-100kb');
    await expect(page.getByRole('heading', { level: 1, name: /jpg to pdf under 100 kb/i })).toBeVisible();
    await page.setInputFiles('#jpg-to-pdf-files', [
      { name: '1-tall.png', mimeType: 'image/png', buffer: noisy(600, 900) },
      { name: '2-wide.png', mimeType: 'image/png', buffer: noisy(900, 600) },
    ]);
    await expect(page.getByText('Pages, in order')).toBeVisible();
    await page.getByRole('button', { name: 'Make the PDF' }).click();
    await expect(page.getByRole('status').filter({ hasText: /Done: 2 pages/ })).toBeVisible({ timeout: 60_000 });

    const { name, bytes } = await downloaded(page, /download pdf/i);
    expect(name).toBe('1-tall.pdf');
    expect(bytes.byteLength).toBeLessThanOrEqual(100 * 1024);
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPages().map((p) => [Math.round(p.getWidth()), Math.round(p.getHeight())])).toEqual([
      [595, 842],
      [842, 595],
    ]);
  });

  test('says honestly when the limit is out of reach', async ({ page }) => {
    await page.goto('/jpg-to-pdf-under-100kb');
    const files = Array.from({ length: 6 }, (_, i) => ({ name: `p${i + 1}.png`, mimeType: 'image/png', buffer: noisy(1200, 1600) }));
    await page.setInputFiles('#jpg-to-pdf-files', files);
    await page.getByRole('radio', { name: 'Under 50 KB' }).click();
    await page.getByRole('button', { name: 'Make the PDF' }).click();
    await expect(page.getByRole('status').filter({ hasText: /out of reach for 6 pages/ })).toBeVisible({ timeout: 90_000 });
  });
});

test.describe('Signature Resizer', () => {
  /** Grey, unevenly lit paper with a dark scribble on it, like a phone photo. */
  const signature = () =>
    png(800, 400, (x, y) => {
      const paper = 150 + Math.round((x / 800) * 70);
      const onStroke = Math.abs(y - (200 + Math.round(60 * Math.sin(x / 40)))) < 4 && x > 120 && x < 680;
      return onStroke ? [30, 30, 60] : [paper, paper, paper];
    });

  test('makes a 140 x 60 JPEG inside 10 to 20 KB on white, padding a small file up to the minimum', async ({ page }) => {
    await page.goto('/signature-resizer');
    await page.setInputFiles('#signature-file', { name: 'my sign.png', mimeType: 'image/png', buffer: signature() });
    const status = page.getByRole('status').filter({ hasText: /140 × 60 pixels/ });
    await expect(status).toBeVisible({ timeout: 30_000 });
    await expect(status).toContainText('comment data was added');

    const { name, bytes } = await downloaded(page, /download signature/i);
    expect(name).toBe('my sign-signature-140x60.jpg');
    expect(bytes.byteLength).toBeGreaterThanOrEqual(10_240);
    expect(bytes.byteLength).toBeLessThanOrEqual(20_000);
    expect(jpegSize(bytes)).toEqual({ width: 140, height: 60 });

    // The browser itself must still decode it, at its real size, with white paper in the corner.
    const corner = await page.evaluate(async (b64) => {
      const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const bmp = await createImageBitmap(new Blob([bin], { type: 'image/jpeg' }));
      const c = new OffscreenCanvas(bmp.width, bmp.height);
      const ctx = c.getContext('2d')!;
      ctx.drawImage(bmp, 0, 0);
      return { w: bmp.width, h: bmp.height, px: [...ctx.getImageData(1, 1, 1, 1).data] };
    }, bytes.toString('base64'));
    expect(corner.w).toBe(140);
    expect(corner.h).toBe(60);
    expect(Math.min(...corner.px.slice(0, 3))).toBeGreaterThan(240);
  });

  test('keeps the signature’s shape under a size-only preset and takes custom numbers', async ({ page }) => {
    await page.goto('/signature-resizer');
    await page.setInputFiles('#signature-file', { name: 's.png', mimeType: 'image/png', buffer: signature() });
    await page.getByLabel('Which form is it for?').selectOption('ssc');
    // The default banking preset is also 10 to 20 KB, at 140 x 60: wait for the SSC result, not the one it replaces.
    const ssc = page.getByRole('status').filter({ hasText: /inside 10 to 20 KB/ }).filter({ hasNotText: /140 × 60 pixels/ });
    await expect(ssc).toBeVisible({ timeout: 30_000 });
    // Cropped to a wide scribble, so the frame is wide too, not 140 x 60.
    const [, w, h] = /(\d+) × (\d+) pixels/.exec((await ssc.textContent()) ?? '')!.map(Number);
    expect(w! / h!).toBeGreaterThan(2.5);
    expect(w).not.toBe(140);

    await page.getByLabel('Which form is it for?').selectOption('custom');
    await page.getByLabel('Width').fill('300');
    await page.getByLabel('Height').fill('100');
    await page.getByLabel('Smallest file').fill('5');
    await page.getByLabel('Largest file').fill('8');
    await expect(page.getByRole('status').filter({ hasText: /300 × 100 pixels/ })).toBeVisible({ timeout: 30_000 });
    const { bytes } = await downloaded(page, /download signature/i);
    expect(jpegSize(bytes)).toEqual({ width: 300, height: 100 });
    expect(bytes.byteLength).toBeGreaterThanOrEqual(5 * 1024);
    expect(bytes.byteLength).toBeLessThanOrEqual(8_000);
  });
});

test.describe('Bulk QR Code Generator', () => {
  test('makes a named PNG per CSV row in one ZIP, and lists the row too long to encode', async ({ page }) => {
    await page.goto('/bulk-qr-generator');
    const csv = ['table,link', 'T1,https://x.example/t/1', 'T2,https://x.example/t/2', `Huge,https://x.example/${'a'.repeat(3000)}`, 'T1,https://x.example/t/1b'].join('\n');
    await page.setInputFiles('#bulk-qr-file', { name: 'tables.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
    // The link column is found and the other column names the files.
    await expect(page.getByLabel('The codes hold')).toHaveValue('1');
    await expect(page.getByLabel('Name the files by')).toHaveValue('0');
    await expect(page.getByText('4 codes to make')).toBeVisible();
    await expect(page.getByRole('img', { name: /first code, T1/ })).toBeVisible();

    await page.getByRole('button', { name: 'Make the ZIP' }).click();
    await expect(page.getByText(/3 codes made/)).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/Line 4 \(Huge\)/)).toBeVisible();

    const { name, bytes } = await downloaded(page, /download zip/i);
    expect(name).toBe('tables-qr.zip');
    const text = bytes.toString('latin1');
    for (const file of ['T1.png', 'T2.png', 'T1-2.png']) expect(text).toContain(file);
    expect(text).not.toContain('Huge.png');
    // Each stored entry is a real PNG.
    expect(text.split('\x89PNG').length - 1).toBe(3);
  });

  test('names a pasted list’s ZIP plainly and offers SVG', async ({ page }) => {
    await page.goto('/bulk-qr-generator');
    await page.fill('#bulk-qr-text', 'https://x.example/1\nhttps://x.example/2');
    await page.getByRole('button', { name: 'SVG' }).click();
    await page.getByRole('button', { name: 'Make the ZIP' }).click();
    await expect(page.getByText(/2 codes made/)).toBeVisible({ timeout: 30_000 });
    const { name, bytes } = await downloaded(page, /download zip/i);
    expect(name).toBe('qr-codes.zip');
    const text = bytes.toString('latin1');
    expect(text).toContain('qr-001.svg');
    expect(text.split('<svg').length - 1).toBe(2);
  });
});

test.describe('Thumb Impression Resizer', () => {
  /** An over-inked thumb on shaded paper: a solid blue core inside ridges. A signature threshold would hollow the core out. */
  const thumb = () =>
    png(600, 700, (x, y) => {
      const paper = 160 + Math.round((x / 600) * 70);
      const r = Math.hypot((x - 300) / 150, (y - 350) / 200);
      if (r >= 1) return [paper, paper, Math.round(paper * 0.95)];
      const ink = r < 0.45 || Math.sin(r * 2 * Math.PI * 9) > 0;
      return ink ? [40, 60, 150] : [Math.round(paper * 0.75), Math.round(paper * 0.78), Math.round(paper * 0.9)];
    });

  async function decode(page: Page, bytes: Buffer) {
    return page.evaluate(async (b64) => {
      const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const bmp = await createImageBitmap(new Blob([bin], { type: 'image/jpeg' }));
      const c = new OffscreenCanvas(bmp.width, bmp.height);
      const ctx = c.getContext('2d')!;
      ctx.drawImage(bmp, 0, 0);
      const at = (x: number, y: number) => [...ctx.getImageData(x, y, 1, 1).data].slice(0, 3);
      return { w: bmp.width, h: bmp.height, corner: at(1, 1), centre: at(bmp.width >> 1, bmp.height >> 1) };
    }, bytes.toString('base64'));
  }

  test('makes a 240 x 240 JPEG inside 20 to 50 KB, the paper white and the solid core kept', async ({ page }) => {
    await page.goto('/thumb-impression-resizer');
    await page.setInputFiles('#thumb-file', { name: 'left thumb.png', mimeType: 'image/png', buffer: thumb() });
    const status = page.getByRole('status').filter({ hasText: /240 × 240 pixels/ });
    await expect(status).toBeVisible({ timeout: 30_000 });
    await expect(status).toContainText('inside 20 to 50 KB');

    const { name, bytes } = await downloaded(page, /download thumb impression/i);
    expect(name).toBe('left thumb-thumb-240x240.jpg');
    expect(bytes.byteLength).toBeGreaterThanOrEqual(20_480);
    expect(bytes.byteLength).toBeLessThanOrEqual(50_000);
    expect(jpegSize(bytes)).toEqual({ width: 240, height: 240 });
    const px = await decode(page, bytes);
    expect(Math.min(...px.corner)).toBeGreaterThan(240);
    // The centre of the print is the over-inked core: it must still be ink.
    expect(px.centre[0]! * 0.299 + px.centre[1]! * 0.587 + px.centre[2]! * 0.114).toBeLessThan(120);
  });

  test('keeps the print upright and grey under the NEET preset', async ({ page }) => {
    await page.goto('/thumb-impression-resizer');
    await page.setInputFiles('#thumb-file', { name: 't.png', mimeType: 'image/png', buffer: thumb() });
    await page.getByLabel('Which form is it for?').selectOption('neet');
    await page.getByRole('button', { name: 'Black and white' }).click();
    const neet = page.getByRole('status').filter({ hasText: /inside 10 to 200 KB/ });
    await expect(neet).toBeVisible({ timeout: 30_000 });
    const [, w, h] = /(\d+) × (\d+) pixels/.exec((await neet.textContent()) ?? '')!.map(Number);
    // Cropped to a print taller than wide.
    expect(h! / w!).toBeGreaterThan(1.15);
    const { bytes } = await downloaded(page, /download thumb impression/i);
    const px = await decode(page, bytes);
    expect(Math.max(...px.centre) - Math.min(...px.centre)).toBeLessThan(12);
  });
});
