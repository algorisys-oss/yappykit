import { expect, test, type Page } from '@playwright/test';

/**
 * The text codecs, in a real browser.
 *
 * The transforms themselves are unit tested in core/text. What only a browser
 * can prove is the shell around them: that typing converts live, that a bad
 * decode shows its message where a screen reader will announce it, and that
 * Swap really hands the result back and flips the direction.
 */

const box = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true });

test('encodes accented text and emoji as UTF-8 Base64, as you type', async ({ page }) => {
  await page.goto('/base64');
  const sent: string[] = [];
  page.on('request', (r) => {
    if (r.method() !== 'GET') sent.push(`${r.method()} ${r.url()}`);
  });

  await box(page, 'Text').fill('café 😀');
  // btoa() would throw on this input; the UTF-8 bytes are what every server expects.
  await expect(box(page, 'Base64')).toHaveValue('Y2Fmw6kg8J+YgA==');
  await expect(page.getByText('6 characters in, 16 out')).toBeVisible();
  expect(sent).toEqual([]);
});

test('URL-safe Base64 swaps + and / and drops the padding', async ({ page }) => {
  await page.goto('/base64');
  await box(page, 'Text').fill('café 😀');
  // The input is visually hidden under zen's drawn control, so drive it the way
  // a keyboard user does; that also proves the label reaches it.
  const urlSafe = page.getByRole('switch', { name: /URL-safe/ });
  await urlSafe.focus();
  await page.keyboard.press('Space');
  await expect(urlSafe).toHaveAttribute('aria-checked', 'true');
  await expect(box(page, 'Base64')).toHaveValue('Y2Fmw6kg8J-YgA');
});

test('a bad decode says what is wrong and where, and shows no stale result', async ({ page }) => {
  await page.goto('/base64');
  await box(page, 'Text').fill('café');
  await expect(box(page, 'Base64')).toHaveValue('Y2Fmw6k=');

  await page.getByRole('radio', { name: 'Decode' }).click();
  const input = box(page, 'Base64');
  await input.fill('Y2F%w6k=');

  const alert = page.getByRole('alert');
  await expect(alert).toHaveText(/This is not valid Base64: "%" at position 4/);
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(box(page, 'Text')).toHaveValue('');
  await expect(page.getByRole('button', { name: 'Swap' })).toBeDisabled();

  // Fixing the input clears the message.
  await input.fill('Y2Fmw6k=');
  await expect(alert).toHaveCount(0);
  await expect(box(page, 'Text')).toHaveValue('café');
});

test('Swap moves the result into the input and flips the direction', async ({ page }) => {
  await page.goto('/base64');
  await box(page, 'Text').fill('café');
  await page.getByRole('button', { name: 'Swap' }).click();

  await expect(page.getByRole('radio', { name: 'Decode' })).toHaveAttribute('aria-checked', 'true');
  await expect(box(page, 'Base64')).toHaveValue('Y2Fmw6k=');
  await expect(box(page, 'Text')).toHaveValue('café');
});

const TOOLS: { path: string; coded: string; plain: string; encoded: string }[] = [
  { path: '/url-encoder', coded: 'URL-encoded', plain: 'café & crème', encoded: 'caf%C3%A9%20%26%20cr%C3%A8me' },
  { path: '/html-entities', coded: 'HTML', plain: '<b>Tom & Jerry</b>', encoded: '&lt;b&gt;Tom &amp; Jerry&lt;/b&gt;' },
  { path: '/hex-encoder', coded: 'Hex', plain: 'café', encoded: '63 61 66 c3 a9' },
  { path: '/base32-encoder', coded: 'Base32', plain: 'café', encoded: 'MNQWNQ5J' },
  { path: '/unicode-converter', coded: 'Escaped', plain: 'café 😀', encoded: 'caf\\u00e9 \\u{1f600}' },
];

for (const t of TOOLS) {
  test(`${t.path} encodes, and decodes its own output back`, async ({ page }) => {
    await page.goto(t.path);
    await box(page, 'Text').fill(t.plain);
    await expect(box(page, t.coded)).toHaveValue(t.encoded);
    await page.getByRole('button', { name: 'Swap' }).click();
    await expect(box(page, 'Text')).toHaveValue(t.plain);
  });
}

test('each decoder names its own format when the input is broken', async ({ page }) => {
  await page.goto('/url-encoder');
  await page.getByRole('radio', { name: 'Decode' }).click();
  await box(page, 'URL-encoded').fill('100%');
  await expect(page.getByRole('alert')).toHaveText(/This is not valid URL encoding: "%" at position 4/);

  await page.goto('/unicode-converter');
  await page.getByRole('radio', { name: 'Decode' }).click();
  await box(page, 'Escaped').fill('x\\uD83D y');
  await expect(page.getByRole('alert')).toHaveText(/half of a pair/);
});
