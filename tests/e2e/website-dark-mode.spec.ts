import { expect, test, type Page } from '@playwright/test';

/**
 * Dark mode bookmarklet.
 *
 * The unit tests prove the filter algebra on a model. These prove it in each
 * real engine: that a page with no background of its own really goes dark,
 * that a photo comes back in its own colours, and that a second click undoes it.
 */

/** The rendered colour at one point of the viewport, read back from a screenshot. */
async function pixel(page: Page, x: number, y: number): Promise<number[]> {
  const png = await page.screenshot({ clip: { x, y, width: 1, height: 1 } });
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    return Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3));
  }, png.toString('base64'));
}

async function bookmarkletCode(page: Page): Promise<string> {
  await page.goto('/website-dark-mode');
  const href = await page.getByRole('link', { name: 'Dark mode', exact: true }).getAttribute('href');
  expect(href).toMatch(/^javascript:/);
  return decodeURIComponent(href!.slice('javascript:'.length));
}

/** A plain light page that sets no background, with a picture half soft brown and half strong red. */
async function lightPage(page: Page) {
  await page.setViewportSize({ width: 400, height: 300 });
  await page.setContent(
    '<!doctype html><body style="margin:0"><h1 style="margin:0">Hello</h1><canvas id="c" width="80" height="80"></canvas></body>',
  );
  await page.evaluate(() => {
    const ctx = (document.getElementById('c') as HTMLCanvasElement).getContext('2d')!;
    ctx.fillStyle = 'rgb(150, 120, 100)';
    ctx.fillRect(0, 0, 40, 80);
    ctx.fillStyle = 'rgb(200, 60, 40)';
    ctx.fillRect(40, 0, 40, 80);
  });
}

test('darkens a page, keeps its picture, and undoes on a second click', async ({ page }) => {
  const code = await bookmarkletCode(page);
  await lightPage(page);
  const picture = await page.locator('#c').boundingBox();
  const py = picture!.y + 40;

  expect(await pixel(page, 350, 250)).toEqual([255, 255, 255]);

  await page.evaluate(code);
  const bg = await pixel(page, 350, 250);
  expect(Math.max(...bg), `background ${bg}`).toBeLessThan(40);
  // A soft colour comes back as it was, give or take the rounded contrast.
  const soft = await pixel(page, picture!.x + 20, py);
  [150, 120, 100].forEach((want, i) => expect(Math.abs(soft[i]! - want), `soft ${soft}`).toBeLessThanOrEqual(6));
  // A strong colour clips on the way through, so it comes back muted but still red, not a negative.
  const [r, g, b] = await pixel(page, picture!.x + 60, py);
  expect(r! - g!, `strong ${[r, g, b]}`).toBeGreaterThan(60);
  expect(r! - b!, `strong ${[r, g, b]}`).toBeGreaterThan(60);

  await page.evaluate(code);
  expect(await pixel(page, 350, 250)).toEqual([255, 255, 255]);
});

test('clicking the button on YappyKit itself explains instead of running', async ({ page }) => {
  await page.goto('/website-dark-mode');
  await page.getByRole('link', { name: 'Dark mode', exact: true }).click();
  await expect(page.getByText('Clicking it here does nothing.')).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).filter)).toBe('none');
});

test('the level and picture choices change the bookmark and the preview', async ({ page }) => {
  await page.goto('/website-dark-mode');
  const link = page.getByRole('link', { name: 'Dark mode', exact: true });
  const dark = await link.getAttribute('href');

  await page.getByRole('radio', { name: 'Dim' }).click();
  await expect(link).not.toHaveAttribute('href', dark!);
  expect(decodeURIComponent((await link.getAttribute('href'))!)).toContain('invert(0.85)');
  await expect(page.getByTestId('dark-sample')).toHaveCSS('filter', /invert\(0\.85\)/);

  await page.getByText('Keep photos and videos in their own colours').click();
  expect(decodeURIComponent((await link.getAttribute('href'))!)).not.toContain('img,video');
});

test('a keyboard user who presses the button is shown the copy route', async ({ page }) => {
  await page.goto('/website-dark-mode');
  const code = page.getByLabel('Bookmarklet code');
  await expect(code).toBeHidden();
  await page.getByRole('link', { name: 'Dark mode', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(code).toBeVisible();
  await expect(page.getByText('or use Copy code below')).toBeVisible();
});

test('on a touch screen the copy steps are open from the start', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.use.isMobile, 'needs a coarse pointer');
  await page.goto('/website-dark-mode');
  await expect(page.getByLabel('Bookmarklet code')).toBeVisible();
  await expect(page.getByText('No bookmarks bar to drag to?')).toBeVisible();
});
