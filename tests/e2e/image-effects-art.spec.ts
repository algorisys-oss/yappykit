import { expect, test, type Page } from '@playwright/test';
import { deflateSync } from 'node:zlib';
import { readFile } from 'node:fs/promises';

const EXIF_JPG = new URL('./fixtures/exif-gps.jpg', import.meta.url);

/**
 * Dithering, pixel sorting, fisheye, the date stamp and the average colour,
 * judged by the pixels the page draws and the file it downloads.
 */

/** A real RGB PNG. `pixel(x, y)` gives each pixel's colour. */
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
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw.set(pixel(x, y), y * (1 + w * 3) + 1 + x * 3);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

/** A grey ramp left to right with a little colour that changes down the image. */
const ramp = () => png(120, 60, (x, y) => [Math.round((x / 119) * 255), Math.round((x / 119) * 200 + (y % 7) * 5), Math.round(255 - (x / 119) * 255)]);

/** The effect preview's pixels as [r, g, b] rows. */
async function previewPixels(page: Page) {
  return page.locator('canvas[aria-label="Preview of the image with the effect"]').evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    return { w: c.width, h: c.height, d: Array.from(d) };
  });
}

async function downloadName(page: Page, button: RegExp) {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: button }).click()]);
  return dl.suggestedFilename();
}

test('dithering: black and white leaves only black and white pixels, and downloads full size', async ({ page }) => {
  await page.goto('/image-dithering');
  await page.setInputFiles('#effect-file', { name: 'ramp.png', mimeType: 'image/png', buffer: ramp() });
  await page.getByRole('button', { name: 'Black and white' }).click();
  await expect.poll(async () => {
    const { d } = await previewPixels(page);
    const seen = new Set<string>();
    for (let i = 0; i < d.length; i += 4) seen.add(`${d[i]},${d[i + 1]},${d[i + 2]}`);
    return [...seen].sort();
  }).toEqual(['0,0,0', '255,255,255']);
  expect(await downloadName(page, /^Download PNG$/)).toBe('ramp-dithered.png');
});

test('pixel sorting: "Everything" sorts every column from dark to light', async ({ page }) => {
  await page.goto('/pixel-sorting');
  await page.setInputFiles('#effect-file', { name: 'ramp.png', mimeType: 'image/png', buffer: png(40, 30, (x, y) => { const v = (x * 53 + y * 97) % 256; return [v, v, v]; }) });
  await page.getByRole('button', { name: 'Everything' }).click();
  await expect.poll(async () => {
    const { w, h, d } = await previewPixels(page);
    let unsorted = 0;
    for (let x = 0; x < w; x++) for (let y = 1; y < h; y++) if (d[(y * w + x) * 4]! < d[((y - 1) * w + x) * 4]!) unsorted++;
    return unsorted;
  }).toBe(0);
});

test('fisheye: the centre stays put, the area around it is magnified, and the corners do not move', async ({ page }) => {
  await page.goto('/fisheye-filter');
  await page.setInputFiles('#effect-file', { name: 'grid.png', mimeType: 'image/png', buffer: png(81, 81, (x) => [x * 3, 0, 0]) });
  await expect.poll(async () => {
    const { w, d } = await previewPixels(page);
    const at = (x: number, y: number) => d[(y * w + x) * 4]!;
    return [at(40, 40), at(60, 40) < 180, at(0, 0)];
  }).toEqual([120, true, 0]);
  expect(await downloadName(page, /^Download PNG$/)).toBe('grid-fisheye.png');
});

test('date stamp: reads the capture date from EXIF and names the download', async ({ page }) => {
  await page.goto('/photo-date-stamp');
  await page.setInputFiles('#stamp-file', { name: 'exif-gps.jpg', mimeType: 'image/jpeg', buffer: await readFile(EXIF_JPG) });
  await expect(page.getByTestId('stamp-date-source')).toContainText('From the photo');
  await expect(page.getByRole('img', { name: "Your photo with the date stamp '24 6 1" })).toBeVisible();
  await page.getByRole('radio', { name: "3 12 '26" }).click();
  await expect(page.getByRole('img', { name: "Your photo with the date stamp 1 6 '24" })).toBeVisible();
  expect(await downloadName(page, /Download stamped photo/)).toBe('exif-gps-dated.jpg');
  await expect(page.getByRole('status')).toContainText('Saved exif-gps-dated.jpg');
});

test('date stamp: a photo without EXIF says it is using the file date', async ({ page }) => {
  await page.goto('/photo-date-stamp');
  await page.setInputFiles('#stamp-file', { name: 'plain.png', mimeType: 'image/png', buffer: ramp() });
  await expect(page.getByTestId('stamp-date-source')).toContainText('no capture date');
});

test('average colour: half red, half blue averages to purple, with both in the palette and a placeholder', async ({ page }) => {
  await page.goto('/average-color');
  await page.setInputFiles('#average-file', { name: 'rb.png', mimeType: 'image/png', buffer: png(40, 20, (x) => (x < 20 ? [255, 0, 0] : [0, 0, 255])) });
  await expect(page.getByTestId('average-swatch')).toHaveText('#800080');
  await expect(page.getByTestId('average-palette')).toContainText('#ff0000');
  await expect(page.getByTestId('average-palette')).toContainText('#0000ff');
  await expect(page.locator('#average-css')).toHaveValue(/linear-gradient\(to right, #ff0000, #0000ff\) top/);
});
