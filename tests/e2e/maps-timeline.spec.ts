import { expect, test } from '@playwright/test';
import { zip } from '../../src/core/archive/zip';

/**
 * Google Maps Timeline Viewer, fed the shapes Google writes: the phone's
 * Timeline.json, and a Takeout ZIP. The parsers are unit tested; this proves
 * the worker, the ZIP path, the page and the map agree, and that the map
 * fetches nothing.
 */

const json = (v: unknown) => Buffer.from(JSON.stringify(v));
const E7 = (d: number) => Math.round(d * 1e7);

const android = {
  semanticSegments: [
    { startTime: '2026-05-01T09:00:00.000+05:30', endTime: '2026-05-01T12:00:00.000+05:30', visit: { topCandidate: { placeId: 'h', semanticType: 'HOME', placeLocation: { latLng: '12.97°, 77.59°' } } } },
    { startTime: '2026-05-01T12:00:00.000+05:30', endTime: '2026-05-01T13:00:00.000+05:30', activity: { start: { latLng: '12.97°, 77.59°' }, end: { latLng: '13.05°, 77.62°' }, distanceMeters: 12000, topCandidate: { type: 'IN_BUS' } } },
    { startTime: '2026-05-01T13:00:00.000+05:30', endTime: '2026-05-01T18:00:00.000+05:30', visit: { topCandidate: { placeId: 'w', semanticType: 'WORK', placeLocation: { latLng: '13.05°, 77.62°' } } } },
    { startTime: '2026-05-02T09:00:00.000+05:30', endTime: '2026-05-02T12:00:00.000+05:30', activity: { start: { latLng: '13.2°, 77.7°' }, end: { latLng: '28.56°, 77.1°' }, distanceMeters: 1_700_000, topCandidate: { type: 'FLYING' } } },
  ],
};

test('timeline.json: modes, places, a drawn map, and not one request for a tile', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (r) => {
    // blob: and data: URLs are this page's own (WebKit reports the worker and the download as requests).
    const u = new URL(r.url());
    if (/^https?:$/.test(u.protocol) && u.hostname !== 'localhost' && u.hostname !== '127.0.0.1') outside.push(r.url());
  });
  await page.goto('/maps-timeline-viewer');
  await page.setInputFiles('#timeline-files', { name: 'Timeline.json', mimeType: 'application/json', buffer: json(android) });
  await expect(page.getByTestId('modes').locator('li').first()).toContainText('Flying');
  await expect(page.getByTestId('modes')).toContainText('12 km');
  await expect(page.getByTestId('places')).toContainText('Work');
  await expect(page.getByTestId('trace').locator('path')).toHaveCount(2);
  // Around home leaves out Delhi, 1,700 km away: the view tightens, so the bus line spans more of it.
  const before = await page.getByTestId('trace').locator('path').first().getAttribute('d');
  await page.getByRole('radio', { name: /Within 50 km of home/ }).click();
  await expect.poll(() => page.getByTestId('trace').locator('path').first().getAttribute('d')).not.toBe(before);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download map (SVG)' }).click()]);
  expect(dl.suggestedFilename()).toBe('my-timeline.svg');
  // Analytics may be gated off here; whatever else went out, no map server was asked for anything.
  expect(outside.filter((u) => !/google-analytics|googletagmanager/.test(u))).toEqual([]);
});

test('takeout zip: semantic history wins over Records.json, with place names', async ({ page }) => {
  await page.goto('/maps-timeline-viewer');
  const month = {
    timelineObjects: [
      { placeVisit: { location: { latitudeE7: E7(19.11), longitudeE7: E7(72.9), name: 'Office Tower', address: 'Andheri', placeId: 'w' }, duration: { startTimestamp: '2025-03-01T08:30:00Z', endTimestamp: '2025-03-01T17:30:00Z' } } },
      { activitySegment: { startLocation: { latitudeE7: E7(19.11), longitudeE7: E7(72.9) }, endLocation: { latitudeE7: E7(19.07), longitudeE7: E7(72.87) }, duration: { startTimestamp: '2025-03-01T17:30:00Z', endTimestamp: '2025-03-01T18:00:00Z' }, distance: 1500, activityType: 'WALKING' } },
    ],
  };
  const archive = zip([
    { name: 'Takeout/Location History (Timeline)/Semantic Location History/2025/2025_MARCH.json', bytes: json(month) },
    { name: 'Takeout/Location History (Timeline)/Records.json', bytes: json({ locations: [{ latitudeE7: E7(1), longitudeE7: E7(1), timestamp: '2025-01-01T00:00:00Z' }] }) },
    { name: 'Takeout/Maps/Saved places.json', bytes: json({}) },
  ]);
  await page.setInputFiles('#timeline-files', { name: 'takeout-2025.zip', mimeType: 'application/zip', buffer: Buffer.from(archive) });
  await expect(page.getByTestId('places')).toContainText('Office Tower');
  await expect(page.getByTestId('modes')).toContainText('Walking');
  await expect(page.getByText(/raw points only/)).toHaveCount(0);
});

test('records.json alone: the map and days, and an honest note about the rest', async ({ page }) => {
  await page.goto('/maps-timeline-viewer');
  const records = { locations: [0, 1, 2].map((i) => ({ latitudeE7: E7(48.85 + i / 100), longitudeE7: E7(2.35 + i / 100), timestamp: `2024-02-0${i + 1}T10:00:00.000Z` })) };
  await page.setInputFiles('#timeline-files', { name: 'Records.json', mimeType: 'application/json', buffer: json(records) });
  await expect(page.getByText(/raw points only/)).toBeVisible();
  await expect(page.getByTestId('trace').locator('path')).toHaveCount(1);
  await expect(page.getByText('Days recorded', { exact: true }).locator('..')).toContainText('3');
  await expect(page.getByTestId('modes')).toHaveCount(0);
});
