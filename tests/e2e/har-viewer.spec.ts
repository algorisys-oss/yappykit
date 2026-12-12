import { expect, test } from '@playwright/test';

/**
 * The HAR viewer, in a real browser: the file is parsed in a worker, the
 * summary counts the failures, the filters and sorts narrow the table, and a
 * row opens its details. Nothing here leaves the page.
 */

const entry = (url: string, start: number, time: number, status: number, mime: string, text?: string) => ({
  startedDateTime: new Date(Date.UTC(2026, 0, 1, 10, 0, 0, start)).toISOString(),
  time,
  request: { method: url.includes('cart') ? 'POST' : 'GET', url, httpVersion: 'HTTP/2', headers: [{ name: 'Cookie', value: 'sid=live-session' }], queryString: [], headersSize: -1, bodySize: 0 },
  response: {
    status,
    statusText: status === 500 ? 'Internal Server Error' : '',
    httpVersion: 'HTTP/2',
    headers: [{ name: 'content-type', value: mime }],
    content: { size: text?.length ?? 1000, mimeType: mime, ...(text !== undefined ? { text } : {}) },
    headersSize: -1,
    bodySize: text?.length ?? 1000,
  },
  timings: { blocked: 2, dns: 10, connect: 20, ssl: 15, send: 1, wait: Math.max(1, time - 60), receive: 12 },
});

const har = JSON.stringify({
  log: {
    version: '1.2',
    creator: { name: 'WebInspector', version: '537.36' },
    entries: [
      entry('https://shop.example/', 0, 120, 200, 'text/html', '<!doctype html><title>Shop</title>'),
      entry('https://cdn.example/app.js', 130, 2400, 200, 'application/javascript', 'x'.repeat(300_000)),
      entry('https://api.example/cart', 400, 300, 500, 'application/json', '{"error":"database timeout","code":17}'),
      entry('https://cdn.example/logo.png', 150, 80, 200, 'image/png'),
    ],
  },
});

test('opens a HAR, counts failures and secrets, filters, sorts and shows a request', async ({ page }) => {
  await page.goto('/har-viewer');
  await page.setInputFiles('#har-viewer-file', { name: 'shop.har', mimeType: 'application/json', buffer: Buffer.from(har) });

  const summary = page.getByRole('status').filter({ hasText: '4 requests to 3 hosts' });
  await expect(summary).toBeVisible();
  await expect(summary).toContainText('1 failed');
  await expect(page.getByText('This file holds 4 cookie or credential headers')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Clean it with the HAR Sanitizer' })).toHaveAttribute('href', '/har-sanitizer');

  // Slowest first puts the 2.4 s bundle on top.
  await page.getByRole('button', { name: 'Slowest first' }).click();
  await expect(page.locator('tbody tr').first()).toContainText('/app.js');

  // The failure link narrows to the 500.
  await summary.getByRole('button', { name: '1 failed' }).click();
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await page.locator('tbody tr').first().getByRole('button').click();

  const detail = page.getByRole('region', { name: 'Request details' });
  await expect(detail).toContainText('POST https://api.example/cart');
  await expect(detail).toContainText('500 Internal Server Error');
  await expect(detail).toContainText('Waiting for the server');
  await detail.getByText('Response body').click();
  // JSON is laid out for reading.
  await expect(detail.locator('pre')).toContainText('"error": "database timeout"');

  // Type filter and text filter.
  await page.getByLabel('Only failed').uncheck();
  await page.getByRole('button', { name: 'Images' }).click();
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await expect(page.locator('tbody tr').first()).toContainText('/logo.png');
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await page.getByLabel('Filter').fill('cdn.example');
  await expect(page.locator('tbody tr')).toHaveCount(2);

  // A long body is cut on screen and says so.
  await page.getByLabel('Filter').fill('app.js');
  await page.locator('tbody tr').first().getByRole('button').click();
  await detail.getByText('Response body').click();
  await expect(detail).toContainText('Showing the first 64 KB');
});

test('says plainly when the file is not a HAR', async ({ page }) => {
  await page.goto('/har-viewer');
  await page.setInputFiles('#har-viewer-file', { name: 'notes.har', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') });
  await expect(page.getByRole('alert')).toContainText('no log.entries list');
});
