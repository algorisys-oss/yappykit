import { expect, test } from '@playwright/test';

/** CSS and colour generators. Previews live in open shadow roots, which Playwright's CSS locators pierce. */

test('cubic-bezier: a preset fills the code and a handle moves with the arrow keys', async ({ page }) => {
  await page.goto('/cubic-bezier');
  const code = page.locator('#bezier-code');
  await expect(code).toHaveValue(/transition-timing-function: ease;/);
  await page.getByRole('button', { name: 'ease-in-out-back' }).click();
  await expect(code).toHaveValue(/cubic-bezier\(0\.68, -0\.6, 0\.32, 1\.6\)/);
  const handle = page.getByRole('slider', { name: /Handle 1/ });
  await handle.focus();
  await page.keyboard.press('ArrowUp');
  await expect(code).toHaveValue(/cubic-bezier\(0\.68, -0\.59, 0\.32, 1\.6\)/);
  await expect(page.locator('#bezier-preview .ball.a')).toHaveCSS('animation-timing-function', 'cubic-bezier(0.68, -0.59, 0.32, 1.6)');
});

test('clip-path: a shape, an added corner and a keyboard nudge all reach the CSS', async ({ page }) => {
  await page.goto('/clip-path-generator');
  await page.getByRole('button', { name: 'Triangle', exact: true }).click();
  const code = page.locator('#clip-code');
  await expect(code).toHaveValue('clip-path: polygon(50% 0%, 100% 100%, 0% 100%);');
  await page.getByRole('button', { name: 'Add a corner' }).click();
  await expect(page.getByText('4 corners.')).toBeVisible();
  await page.getByRole('slider', { name: /Corner 1 of 4/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(code).toHaveValue(/^clip-path: polygon\(51% 0%, /);
  await expect(page.locator('#clip-preview .shape')).toHaveCSS('clip-path', /polygon\(51% 0%/);
});

test('triangle: direction and method change the CSS and the drawn shape', async ({ page }) => {
  await page.goto('/css-triangle');
  const code = page.locator('#triangle-code');
  await expect(code).toHaveValue(/border-bottom: 100px solid #3b82f6;/);
  await page.getByRole('button', { name: 'Right', exact: true }).click();
  await page.getByRole('radio', { name: 'clip-path' }).click();
  await expect(code).toHaveValue(/clip-path: polygon\(0 0, 100% 50%, 0 100%\);/);
  await expect(page.locator('#triangle-preview .triangle')).toHaveCSS('width', '120px');
});

test('loader: a style change rewrites the HTML and CSS, and the loader is a status region', async ({ page }) => {
  await page.goto('/css-loader-generator');
  await page.getByRole('button', { name: 'Bouncing dots' }).click();
  const code = page.locator('#loader-code');
  await expect(code).toHaveValue(/<div class="loader" role="status"><span><\/span>/);
  await expect(code).toHaveValue(/@keyframes loader-bounce/);
  await expect(code).toHaveValue(/prefers-reduced-motion/);
  await expect(page.locator('#loader-preview .loader > span')).toHaveCount(4);
  await expect(page.getByRole('button', { name: 'Copy code' })).toBeVisible();
});

test('switch: the preview switch toggles like a checkbox, by click and by keyboard', async ({ page }) => {
  await page.goto('/css-switch-generator');
  const input = page.locator('#switch-preview input').first();
  await expect(input).not.toBeChecked();
  await input.click();
  await expect(input).toBeChecked();
  await input.press('Space');
  await expect(input).not.toBeChecked();
  await expect(page.locator('#switch-code')).toHaveValue(/role="switch"/);
});

test('checkbox: the mark choice reaches the CSS and the disabled sample cannot be changed', async ({ page }) => {
  await page.goto('/css-checkbox-generator');
  await page.getByRole('button', { name: 'Cross' }).click();
  await expect(page.locator('#checkbox-code')).toHaveValue(/clip-path: polygon\(20% 0, 50% 30%/);
  const boxes = page.locator('#checkbox-preview input');
  await expect(boxes).toHaveCount(3);
  await expect(boxes.nth(2)).toBeDisabled();
  await boxes.nth(0).click();
  await expect(boxes.nth(0)).toBeChecked();
});

test('glitch text: the text goes into both the element and data-text, escaped', async ({ page }) => {
  await page.goto('/glitch-text-generator');
  await page.locator('#glitch-text').fill('Hi <there>');
  await expect(page.locator('#glitch-preview .glitch')).toHaveAttribute('data-text', 'Hi <there>');
  await expect(page.locator('#glitch-code')).toHaveValue(/data-text="Hi &lt;there&gt;">Hi &lt;there&gt;<\/h1>/);
});

test('color shades: eleven steps with the colour itself at one of them, and a Tailwind export', async ({ page }) => {
  await page.goto('/color-shades');
  await page.locator('#shades-base').fill('#10b981');
  const scale = page.getByTestId('shades-scale').locator('li');
  await expect(scale).toHaveCount(11);
  await expect(page.getByTestId('shades-scale')).toContainText('#10b981');
  await expect(page.getByTestId('shades-scale')).toContainText('★');
  await page.getByRole('radio', { name: 'Tailwind' }).click();
  await expect(page.getByLabel('Exported scale')).toHaveValue(/^brand: \{\n {2}50: '#[0-9a-f]{6}',/);
});

test('color mixer: plain RGB matches CSS color-mix(in srgb)', async ({ page }) => {
  await page.goto('/color-mixer');
  await page.getByRole('radio', { name: 'Plain RGB average' }).click();
  await expect(page.getByTestId('mix-result')).toContainText('#800080');
  await expect(page.locator('#mix-css')).toHaveValue('color-mix(in srgb, #ff0000 50%, #0000ff 50%)');
  await page.getByRole('button', { name: 'Add a colour' }).click();
  await expect(page.locator('#mix-css')).toHaveValue(/^color-mix\(in srgb, color-mix\(in srgb, #ff0000 50%, #0000ff 50%\) 66\.67%, #ffff00 33\.33%\)$/);
});
