import { expect, test } from '@playwright/test';

/** Text and developer tools: bionic reading, speed reader, typing test, bcrypt, JS minify/format, sorting. */

test('bionic reading bolds the start of each word and escapes nothing away', async ({ page }) => {
  await page.goto('/bionic-reading');
  await page.getByLabel('Your text').fill('Reading quickly & well');
  const out = page.getByTestId('bionic-output');
  await expect(out).toHaveText('Reading quickly & well');
  await expect(out.locator('b')).toHaveText(['Read', 'quic', 'we']);
  await page.getByRole('button', { name: 'Strong' }).click();
  await expect(out.locator('b').first()).toHaveText('Readi');
});

test('speed reader shows one word on its focus letter and advances when played', async ({ page }) => {
  await page.goto('/speed-reader');
  await page.getByLabel('Text to read').fill('alpha bravo charlie delta echo foxtrot');
  const word = page.getByTestId('rsvp-word');
  await expect(word).toHaveText('alpha');
  await expect(page.getByText('Word 1 of 6')).toBeVisible();
  await page.getByRole('button', { name: '700 wpm' }).click();
  await page.getByRole('button', { name: 'Start reading' }).click();
  await expect(page.getByText('Word 6 of 6')).toBeVisible({ timeout: 5_000 });
  await expect(word).toHaveText('foxtrot');
});

test('typing test starts on the first key, marks mistakes and scores at the end', async ({ page }) => {
  await page.goto('/typing-test');
  await page.getByRole('button', { name: '15 seconds' }).click();
  const target = (await page.getByTestId('typing-target').innerText()).replace(/\s+/g, ' ');
  const first = target.split(' ').slice(0, 3).join(' ');
  const box = page.getByLabel('Type the words above');
  await box.pressSequentially(`${first} `);
  await box.press('x');
  await expect(page.getByTestId('typing-target').locator('.text-danger')).toHaveCount(1);
  await expect(page.getByText('Finished')).toBeVisible({ timeout: 20_000 });
  const result = page.getByRole('status').filter({ hasText: 'Mistakes' });
  await expect(result).toContainText(/Speed\s*\d+ wpm/);
  await expect(result).toContainText(/Accuracy\s*[\d.]+%/);
});

test('bcrypt hashes, then the hash checks against the right password only', async ({ page }) => {
  await page.goto('/bcrypt-generator');
  await page.getByLabel('Password', { exact: true }).first().fill('hunter2');
  await page.getByRole('button', { name: '10 (common default)' }).click();
  await page.getByRole('button', { name: 'Hash it' }).click();
  const hash = await page.locator('#bcrypt-out').inputValue({ timeout: 20_000 });
  expect(hash).toMatch(/^\$2b\$10\$.{53}$/);
  await page.locator('#bcrypt-check-password').fill('hunter2');
  await page.locator('#bcrypt-check-hash').fill(hash);
  await expect(page.getByText(/Version 2b, cost 10/)).toBeVisible();
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.getByText('Match. This password produces this hash.')).toBeVisible({ timeout: 20_000 });
  await page.locator('#bcrypt-check-password').fill('hunter3');
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.getByText('No match. This password does not produce this hash.')).toBeVisible({ timeout: 20_000 });
});

test('javascript minifier shrinks code and reports a syntax error by line', async ({ page }) => {
  await page.goto('/javascript-minifier');
  await page.getByLabel('Your JavaScript').fill('function add(first, second) {\n  // sum them\n  return first + second;\n}\nwindow.r = add(1, 2);\n');
  const out = page.getByLabel('Minified JavaScript');
  await expect(out).toHaveValue(/window\.r=/, { timeout: 20_000 });
  await expect(out).not.toHaveValue(/sum them/);
  await expect(page.getByText(/bytes to \d+ bytes \(\d+% smaller\)/)).toBeVisible();
  await page.getByLabel('Your JavaScript').fill('var = 1;');
  await expect(page.getByRole('alert')).toContainText(/line 1, column \d+/, { timeout: 20_000 });
});

test('javascript formatter formats JSX and follows the chosen options', async ({ page }) => {
  await page.goto('/javascript-formatter');
  await page.getByLabel('Your JavaScript').fill('const a={b:"x"};const el=<p>{a.b}</p>');
  const out = page.getByLabel('Formatted JavaScript');
  await expect(out).toHaveValue('const a = { b: "x" };\nconst el = <p>{a.b}</p>;\n', { timeout: 20_000 });
  await page.getByLabel('Single quotes').check();
  await page.getByLabel('Semicolons').uncheck();
  await expect(out).toHaveValue("const a = { b: 'x' }\nconst el = <p>{a.b}</p>\n", { timeout: 20_000 });
});

test('sorting visualizer steps, then plays to a sorted row', async ({ page }) => {
  await page.goto('/sorting-visualizer');
  await page.getByRole('button', { name: '16 bars' }).click();
  await page.getByRole('button', { name: 'Insertion sort' }).click();
  const status = page.getByRole('status').filter({ hasText: 'Insertion sort' });
  await expect(status).toContainText(/: 0 of \d+ comparisons, 0 of \d+ moves\./);
  await page.getByRole('button', { name: 'One step' }).click();
  await expect(status).toContainText(/: 1 of \d+ comparisons/);
  await page.getByRole('button', { name: 'Fast' }).click();
  await page.getByRole('button', { name: 'Resume' }).click();
  await expect(status).toContainText('Sorted.', { timeout: 20_000 });
  const heights = await page.locator('svg[aria-label*="bars being sorted"] rect').evaluateAll((rs) => rs.map((r) => Number(r.getAttribute('height'))));
  expect(heights).toEqual([...heights].sort((a, b) => a - b));
});
