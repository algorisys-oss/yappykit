import { expect, test } from '@playwright/test';
import { zip } from '../../src/core/archive/zip';

/**
 * The data-export viewers, fed small exports in the shapes Spotify, Netflix,
 * Google Takeout and Instagram write. The parsers are unit tested; this proves
 * the worker, the ZIP path and the page agree.
 */

const json = (v: unknown) => Buffer.from(JSON.stringify(v));

test('spotify: top artists by time listened, and a year filter', async ({ page }) => {
  await page.goto('/spotify-wrapped');
  await page.setInputFiles('#spotify-files', {
    name: 'StreamingHistory_music_0.json',
    mimeType: 'application/json',
    buffer: json([
      { endTime: '2025-03-01 10:00', artistName: 'Low', trackName: 'Lullaby', msPlayed: 240_000 },
      { endTime: '2026-03-01 10:00', artistName: 'High', trackName: 'Anthem', msPlayed: 600_000 },
      { endTime: '2026-03-02 10:00', artistName: 'Low', trackName: 'Lullaby', msPlayed: 240_000 },
    ]),
  });
  await expect(page.getByTestId('top-artists').locator('li').first()).toContainText('High');
  await expect(page.getByTestId('top-artists').locator('li').first()).toContainText('10 min');
  await page.getByLabel('Period').selectOption('2025');
  await expect(page.getByTestId('top-artists').locator('li')).toHaveCount(1);
  await expect(page.getByTestId('top-artists')).toContainText('Low');
});

test('netflix: shows grouped across episodes, filtered by profile', async ({ page }) => {
  await page.goto('/netflix-wrapped');
  const csv = [
    'Profile Name,Start Time,Duration,Attributes,Title,Supplemental Video Type,Device Type,Bookmark,Latest Bookmark,Country',
    'Sam,2025-05-01 20:00:00,00:45:00,,"Dark: Season 1: Secrets",,TV,,,IN',
    'Sam,2025-05-02 20:00:00,00:50:00,,"Dark: Season 1: Lies",,TV,,,IN',
    'Kid,2025-05-03 09:00:00,00:20:00,,"Bluey: Season 1: Keepy Uppy",,Tablet,,,IN',
    'Kid,2025-05-03 09:30:00,00:01:00,,"A Trailer",TRAILER,Tablet,,,IN',
  ].join('\n');
  await page.setInputFiles('#netflix-files', { name: 'ViewingActivity.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await expect(page.getByTestId('top-shows').locator('li').first()).toContainText('Dark');
  await expect(page.getByTestId('top-shows').locator('li').first()).toContainText('2 plays');
  await page.getByLabel('Profile').selectOption('Kid');
  await expect(page.getByTestId('top-shows').locator('li')).toHaveCount(1);
  await expect(page.getByTestId('top-shows')).toContainText('Bluey');
});

test('netflix: the quick Title,Date list gets an honest explanation', async ({ page }) => {
  await page.goto('/netflix-wrapped');
  await page.setInputFiles('#netflix-files', { name: 'NetflixViewingHistory.csv', mimeType: 'text/csv', buffer: Buffer.from('Title,Date\n"Dark: Season 1",1/2/26') });
  await expect(page.getByRole('alert')).toContainText('no watch times');
});

test('youtube: top channel from a JSON history, ads left out', async ({ page }) => {
  await page.goto('/youtube-wrapped');
  const w = (title: string, channel: string, time: string, ad = false) => ({
    header: 'YouTube', title: `Watched ${title}`, titleUrl: `https://www.youtube.com/watch?v=${title}`, subtitles: [{ name: channel, url: 'x' }], time,
    ...(ad ? { details: [{ name: 'From Google Ads' }] } : {}),
  });
  await page.setInputFiles('#youtube-files', {
    name: 'watch-history.json',
    mimeType: 'application/json',
    buffer: json([w('a', 'Chef', '2026-01-01T10:00:00Z'), w('b', 'Chef', '2026-01-02T10:00:00Z'), w('c', 'News', '2026-01-03T10:00:00Z'), w('ad', 'Brand', '2026-01-03T11:00:00Z', true)]),
  });
  await expect(page.getByTestId('top-channels').locator('li').first()).toContainText('Chef');
  await expect(page.getByTestId('top-channels')).not.toContainText('Brand');
});

test('instagram: reads the ZIP and lists who does not follow back', async ({ page }) => {
  await page.goto('/instagram-unfollowers');
  const archive = zip([
    { name: 'connections/followers_and_following/followers_1.json', bytes: json([{ string_list_data: [{ href: 'https://www.instagram.com/ann', value: 'ann', timestamp: 1 }] }]) },
    {
      name: 'connections/followers_and_following/following.json',
      bytes: json({ relationships_following: [{ title: 'ann', string_list_data: [{ href: 'https://www.instagram.com/_u/ann', timestamp: 2 }] }, { title: 'bob', string_list_data: [{ href: 'https://www.instagram.com/_u/bob', timestamp: 3 }] }] }),
    },
    { name: 'your_instagram_activity/likes/liked_posts.json', bytes: json([]) },
  ]);
  await page.setInputFiles('#instagram-files', { name: 'instagram-me-2026.zip', mimeType: 'application/zip', buffer: Buffer.from(archive) });
  await expect(page.getByTestId('ig-list').locator('li')).toHaveCount(1);
  await expect(page.getByTestId('ig-list')).toContainText('@bob');
  await expect(page.getByRole('link', { name: '@bob' })).toHaveAttribute('href', 'https://www.instagram.com/bob/');
  await page.getByRole('radio', { name: /You don't follow back/ }).click();
  await expect(page.getByTestId('ig-list')).toContainText('Nobody in this list.');
});
