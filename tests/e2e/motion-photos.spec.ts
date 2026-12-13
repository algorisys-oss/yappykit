import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';

/**
 * Live Photo to Video, Live Photo to GIF and Motion Photo to Video, judged by
 * the files they really write. The fixture MOV is a Live Photo's shape: a
 * two-second portrait QuickTime movie with sound.
 */

const MOV = new URL('./fixtures/live-photo.mov', import.meta.url);
const CLIP = new URL('./fixtures/motion-clip.mp4', import.meta.url);
const JPEG = new URL('./fixtures/exif-gps.jpg', import.meta.url);

async function fetchDownload(page: Page, link: RegExp, timeout = 200_000) {
  await expect(page.getByRole('link', { name: link })).toBeVisible({ timeout });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: link }).click()]);
  return { name: dl.suggestedFilename(), bytes: await readFile((await dl.path())!) };
}

async function pickMov(page: Page, id: string) {
  await page.setInputFiles(`#${id}-file`, { name: 'IMG_0420.MOV', mimeType: 'video/quicktime', buffer: await readFile(MOV) });
  await expect(page.getByRole('radio', { name: 'Bounce' })).toBeVisible({ timeout: 60_000 });
}

test.describe('live photos', () => {
  test.setTimeout(240_000);

  test('live photo to video: an H.264 MP4 three times as long when looped', async ({ page }) => {
    await page.goto('/live-photo-to-video');
    await pickMov(page, 'live-video');
    await page.getByRole('radio', { name: 'Loop 3 times' }).click();
    await page.getByRole('button', { name: 'Make MP4' }).click();
    const out = await fetchDownload(page, /Download MP4/);
    expect(out.name).toBe('IMG_0420-loop.mp4');
    expect(out.bytes.subarray(4, 8).toString('ascii')).toBe('ftyp');
    expect(out.bytes.includes(Buffer.from('avc1'))).toBe(true);
    await expect(page.getByText(/6\.0 s of H\.264 MP4 with its sound/)).toBeVisible();
  });

  test('live photo to gif: a looping GIF at the chosen width, bounced', async ({ page }) => {
    await page.goto('/live-photo-to-gif');
    await pickMov(page, 'live-gif');
    await page.getByRole('radio', { name: 'Bounce' }).click();
    await page.locator('#live-gif-width').selectOption('chat');
    await page.getByRole('button', { name: 'Make GIF' }).click();
    const out = await fetchDownload(page, /Download GIF/);
    expect(out.name).toBe('IMG_0420.gif');
    expect(out.bytes.subarray(0, 6).toString('ascii')).toBe('GIF89a');
    expect(out.bytes.readUInt16LE(6)).toBe(320);
    expect(out.bytes.includes(Buffer.from('NETSCAPE2.0'))).toBe(true);
    await expect(page.getByText(/4\.0 s at 12 frames a second, 320 px wide/)).toBeVisible();
  });
});

test('motion photo to video: copies the MP4 out byte for byte, and says when there is none', async ({ page }) => {
  await page.goto('/motion-photo-to-video');
  const clip = await readFile(CLIP);
  const still = await readFile(JPEG);
  // Google's layout: the XMP names the offset from the end, the MP4 follows the picture.
  const xmp = Buffer.from(`<x:xmpmeta><rdf:Description GCamera:MicroVideo="1" GCamera:MicroVideoOffset="${clip.length}"/></x:xmpmeta>`);
  const motion = Buffer.concat([still.subarray(0, 2), xmp, still.subarray(2), clip]);
  await page.setInputFiles('#motion-files', [
    { name: 'PXL_20261201_MP.jpg', mimeType: 'image/jpeg', buffer: motion },
    { name: 'plain.jpg', mimeType: 'image/jpeg', buffer: still },
  ]);
  await expect(page.getByTestId('motion-results').locator('li')).toHaveCount(2);
  await expect(page.getByText('1 of 2 photos had a video.', { exact: false })).toBeVisible();
  await expect(page.getByText(/No video inside/)).toBeVisible();
  const out = await fetchDownload(page, /Download MP4/, 10_000);
  expect(out.name).toBe('PXL_20261201_MP.mp4');
  expect(out.bytes.equals(clip)).toBe(true);
  await expect.poll(() => page.locator('video').evaluate((v: HTMLVideoElement) => v.readyState), { timeout: 10_000 }).toBeGreaterThan(0);
});
