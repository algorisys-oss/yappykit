import { expect, test, type Page } from '@playwright/test';

/**
 * The device tests, in a real browser. Displays, clicks and sound are the
 * browser's own; a controller is not something a CI machine has, so the
 * gamepad pages get a fake navigator.getGamepads with a stick that drifts.
 */

/** A standard-layout pad: left stick resting at (0, -0.3), right centred, button 0 pressed when window.__press is set. */
async function fakePad(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __press: boolean };
    w.__press = false;
    const pad = () => ({
      id: 'Test Controller (STANDARD GAMEPAD)',
      index: 0,
      connected: true,
      mapping: 'standard',
      timestamp: performance.now(),
      axes: [0, -0.3, 0.01, 0],
      buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === 0 && w.__press, touched: false, value: i === 0 && w.__press ? 1 : 0 })),
    });
    Object.defineProperty(navigator, 'getGamepads', { value: () => [pad(), null, null, null], configurable: true });
  });
}

test('gamepad tester shows the pad, lights a held button and counts it as working', async ({ page }) => {
  await fakePad(page);
  await page.goto('/gamepad-tester');
  await expect(page.getByText('Test Controller (STANDARD GAMEPAD)')).toBeVisible();
  await expect(page.getByText('0 of 17 buttons have worked so far')).toBeVisible();
  await page.evaluate(() => ((window as unknown as { __press: boolean }).__press = true));
  await expect(page.locator('li[data-pressed="true"]')).toContainText('A / Cross');
  await page.evaluate(() => ((window as unknown as { __press: boolean }).__press = false));
  await expect(page.getByText('1 of 17 buttons have worked so far')).toBeVisible();
  await expect(page.getByRole('img', { name: /Left stick: x 0.00, y -0.30/ })).toBeVisible();
});

test('stick drift test calls a stick resting at 30% drift and a centred one fine', async ({ page }) => {
  await fakePad(page);
  await page.goto('/stick-drift-test');
  await page.getByRole('button', { name: /measure/i }).click();
  const left = page.getByText('Left stick', { exact: true }).locator('..');
  await expect(left).toContainText('Drift. This stick rests far enough off centre', { timeout: 10_000 });
  await expect(left).toContainText('furthest from centre 30%');
  await expect(page.getByText('Right stick', { exact: true }).locator('..')).toContainText('No drift');
});

test('refresh rate test names a rate in hertz', async ({ page }) => {
  await page.goto('/refresh-rate-test');
  await expect(page.getByRole('status').filter({ hasText: /^\d+(\.\d)? Hz/ })).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText(/one frame every [\d.]+ ms/)).toBeVisible();
});

test('reaction time test refuses an early click and times a real one', async ({ page }) => {
  await page.goto('/reaction-time-test');
  const panel = page.getByRole('button', { name: /click to start/i });
  await panel.click();
  await page.getByRole('button', { name: /wait for green/i }).click();
  await expect(page.getByRole('button', { name: /too soon/i })).toBeVisible();
  await page.getByRole('button', { name: /too soon/i }).click();
  const go = page.getByRole('button', { name: /^Click!/ });
  await go.waitFor({ timeout: 10_000 });
  await page.waitForTimeout(150);
  await go.click();
  await expect(page.getByRole('button', { name: /^\d+ ms/ })).toBeVisible();
  await expect(page.getByText('Median', { exact: true })).toBeVisible();
});

test('cps test starts on the first click and reports clicks per second', async ({ page }) => {
  await page.goto('/cps-test');
  await page.getByRole('button', { name: '5 seconds' }).click();
  const panel = page.getByRole('button', { name: /click here to start/i });
  const box = (await panel.boundingBox())!;
  for (let i = 0; i < 12; i++) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.up();
  }
  await expect(page.getByText(/^\d+(\.\d+)? clicks per second$/)).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText(/12 clicks in 5 seconds/)).toBeVisible();
});

test('dead pixel test fills the screen, steps through colours and closes on Esc', async ({ page }) => {
  await page.goto('/dead-pixel-test');
  await page.getByRole('button', { name: 'Start the full-screen test' }).click();
  const overlay = page.getByRole('dialog', { name: 'Dead pixel test' });
  await expect(overlay).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await page.keyboard.press('ArrowRight');
  await expect(overlay).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await overlay.click({ position: { x: 20, y: 200 } });
  await expect(overlay).toHaveCSS('background-color', 'rgb(255, 0, 0)');
  await page.keyboard.press('ArrowLeft');
  await expect(overlay).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await page.keyboard.press('Escape');
  await expect(overlay).toBeHidden();
});

test('speaker test plays a channel and ends on its own', async ({ page }) => {
  await page.goto('/speaker-test');
  await page.getByRole('button', { name: 'Play left' }).click();
  await expect(page.getByRole('button', { name: 'Stop left' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Playing: Left.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Play left' })).toBeVisible({ timeout: 5_000 });
});
