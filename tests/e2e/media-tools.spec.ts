import { readFile } from 'node:fs/promises';
import { deflateSync } from 'node:zlib';
import { expect, test, type Page } from '@playwright/test';

/**
 * Ringtone Maker, MP3 to M4R, Audio to Video, Movie Barcode and Video to
 * ASCII, judged by the files the wasm engine (or MediaRecorder) really writes.
 * The argument lists are unit tested; only a browser proves ffmpeg accepts them.
 */

const TONE = new URL('./fixtures/tone-2s.wav', import.meta.url);
const CLIP = new URL('./fixtures/blur-clip.webm', import.meta.url);

/** A small real PNG for the cover picture. */
function png(w: number, h: number): Buffer {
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
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw.set([x * 2, y * 2, 120], y * (1 + w * 3) + 1 + x * 3);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

async function fetchDownload(page: Page, link: RegExp, timeout = 200_000) {
  await expect(page.getByRole('link', { name: link })).toBeVisible({ timeout });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: link }).click()]);
  return { name: dl.suggestedFilename(), bytes: await readFile((await dl.path())!) };
}

const brand = (b: Buffer) => ({ box: b.subarray(4, 8).toString('ascii'), major: b.subarray(8, 12).toString('ascii') });

test.describe('engine tools', () => {
  test.setTimeout(240_000);

  test('ringtone maker: writes an M4R the iPhone way, and an MP3 when asked', async ({ page }) => {
    await page.goto('/ringtone-maker');
    await page.setInputFiles('#ringtone-maker-file', { name: 'tone-2s.wav', mimeType: 'audio/wav', buffer: await readFile(TONE) });
    await expect(page.getByLabel('Start', { exact: true })).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText('The result will last 2.00 s.')).toBeVisible();
    await page.getByRole('button', { name: 'Make ringtone' }).click();
    const m4r = await fetchDownload(page, /^Download result$/);
    expect(m4r.name).toBe('tone-2s-ringtone.m4r');
    // The M4R-specific MIME type must not stop the page's own player reading it.
    const played = await page.getByLabel('Result').evaluate(
      (a: HTMLAudioElement) => new Promise<number>((r) => (a.readyState >= 1 ? r(a.duration) : (a.addEventListener('loadedmetadata', () => r(a.duration)), a.addEventListener('error', () => r(-1))))),
    );
    expect(played).toBeGreaterThan(1.5);
    expect(brand(m4r.bytes)).toEqual({ box: 'ftyp', major: 'M4A ' });

    await page.getByRole('radio', { name: 'MP3' }).click();
    await page.getByRole('button', { name: 'Make ringtone' }).click();
    const mp3 = await fetchDownload(page, /^Download result$/);
    expect(mp3.name).toBe('tone-2s-ringtone.mp3');
  });

  test('mp3 to m4r: a short file converts whole', async ({ page }) => {
    await page.goto('/mp3-to-m4r');
    await page.setInputFiles('#mp3-to-m4r-file', { name: 'tone-2s.wav', mimeType: 'audio/wav', buffer: await readFile(TONE) });
    await expect(page.getByText('Under 40 seconds')).toBeVisible({ timeout: 30_000 });
    await page.getByRole('button', { name: 'Convert to M4R' }).click();
    const out = await fetchDownload(page, /^Download result$/);
    expect(out.name).toBe('tone-2s.m4r');
    expect(brand(out.bytes).box).toBe('ftyp');
  });

  test('audio to video: a picture and a sound become an MP4 as long as the sound', async ({ page }) => {
    await page.goto('/audio-to-video');
    await page.setInputFiles('#atv-audio', { name: 'tone-2s.wav', mimeType: 'audio/wav', buffer: await readFile(TONE) });
    await page.setInputFiles('#atv-image', { name: 'cover.png', mimeType: 'image/png', buffer: png(120, 80) });
    await page.getByRole('radio', { name: /Landscape/ }).click();
    await page.getByRole('button', { name: 'Make video' }).click();
    await expect(page.getByRole('status')).toContainText('Done: 1920 × 1080', { timeout: 200_000 });
    const duration = await page.getByLabel('The new video').evaluate(
      (v: HTMLVideoElement) => new Promise<number>((r) => (v.readyState >= 1 ? r(v.duration) : v.addEventListener('loadedmetadata', () => r(v.duration)))),
    );
    expect(duration).toBeGreaterThan(1.5);
    expect(duration).toBeLessThan(2.6);
    const out = await fetchDownload(page, /^Download MP4/);
    expect(out.name).toBe('tone-2s.mp4');
    expect(brand(out.bytes).box).toBe('ftyp');
  });

  test('movie barcode: a square PNG of the asked size', async ({ page }) => {
    await page.goto('/movie-barcode');
    await page.setInputFiles('#movie-barcode-file', { name: 'clip.webm', mimeType: 'video/webm', buffer: await readFile(CLIP) });
    await page.getByLabel('Size').selectOption('square');
    await page.getByRole('radio', { name: 'Flat stripes' }).click();
    await page.getByRole('button', { name: 'Make barcode' }).click();
    const out = await fetchDownload(page, /^Download barcode PNG/);
    expect(out.name).toBe('clip-barcode.png');
    expect([out.bytes.readUInt32BE(16), out.bytes.readUInt32BE(20)]).toEqual([1200, 1200]);
    await expect(page.getByRole('status')).toContainText('1200 × 1200 PNG');
  });
});

test('video to ascii: draws the first frame as text, and copies it', async ({ page, context, browserName }) => {
  await page.goto('/video-to-ascii');
  await page.setInputFiles('#ascii-video-file', { name: 'clip.webm', mimeType: 'video/webm', buffer: await readFile(CLIP) });
  const copyButton = page.getByRole('button', { name: 'Copy this frame as text' });
  await expect(copyButton).toBeEnabled({ timeout: 30_000 });
  const stage = page.getByRole('img', { name: 'The video as ASCII art' });
  // Green-screen ink on a near-black background: count the inked pixels.
  await expect.poll(() => stage.evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 1]! > 100) n++;
    return n;
  })).toBeGreaterThan(100);
  expect(await stage.evaluate((c: HTMLCanvasElement) => c.width)).toBeGreaterThan(800);
  if (browserName === 'chromium') {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await copyButton.click();
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text.split('\n').length).toBeGreaterThan(10);
  }
});

test('video to ascii: records the ASCII version as a video', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Canvas recording support differs by engine; the page shows its own fallback where it is missing.');
  test.setTimeout(60_000);
  await page.goto('/video-to-ascii');
  await page.setInputFiles('#ascii-video-file', { name: 'clip.webm', mimeType: 'video/webm', buffer: await readFile(CLIP) });
  await expect(page.getByRole('button', { name: 'Copy this frame as text' })).toBeEnabled({ timeout: 30_000 });
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30_000 }), page.getByRole('button', { name: 'Record ASCII video' }).click()]);
  expect(dl.suggestedFilename()).toMatch(/^clip-ascii\.(webm|mp4)$/);
  expect((await readFile((await dl.path())!)).byteLength).toBeGreaterThan(1000);
  await expect(page.getByText('The ASCII video has no sound.')).toBeVisible();
});
