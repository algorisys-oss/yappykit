import { describe, it, expect } from 'vitest';
import { newestByPath, pageDate } from './lastmod';
import { categoryRouteKey, toolsFor } from '../i18n/routes';

// `git log --format=@%cs --name-only`, newest commit first.
const LOG = [
  '@2026-12-05',
  '',
  'src/routes/tools/audio-converter.tsx',
  'src/catalogue/audio-converter/copy.ts',
  '@2026-11-20',
  '',
  'src/routes/tools/image-compressor.tsx',
  'src/routes/tools/audio-converter.tsx',
  '@2026-10-01',
  '',
  'src/content/privacy.ts',
  'src/routes/tools/metadata-cleaner.tsx',
].join('\n');

describe('newestByPath', () => {
  it('keeps the newest date for each file, from a log listed newest first', () => {
    const dates = newestByPath(LOG);
    expect(dates.get('src/routes/tools/audio-converter.tsx')).toBe('2026-12-05');
    expect(dates.get('src/routes/tools/image-compressor.tsx')).toBe('2026-11-20');
    expect(dates.get('src/content/privacy.ts')).toBe('2026-10-01');
  });
});

describe('pageDate', () => {
  const dates = newestByPath(LOG);
  const routeFiles = { 'image-compress': 'image-compressor', 'metadata-remove': 'metadata-cleaner' };

  it('dates a tool by its own page file, found through the loader map', () => {
    expect(pageDate('image-compress', dates, routeFiles)).toBe('2026-11-20');
    expect(pageDate('metadata-remove', dates, routeFiles)).toBe('2026-10-01');
  });

  it('counts an English-only tool\'s copy as its content', () => {
    expect(pageDate('audio-converter', dates, routeFiles)).toBe('2026-12-05');
  });

  it('dates a hub by its newest tool, and home by the newest of all', () => {
    expect(toolsFor('en', 'image')).toContain('image-compress');
    expect(pageDate(categoryRouteKey('image'), dates, routeFiles)).toBe('2026-11-20');
    expect(pageDate('home', dates, routeFiles)).toBe('2026-12-05');
  });

  it('dates a content page by its own content file', () => {
    expect(pageDate('privacy', dates, routeFiles)).toBe('2026-10-01');
  });

  it('gives no date rather than a made-up one when nothing is known', () => {
    expect(pageDate('terms', dates, routeFiles)).toBeNull();
    expect(pageDate('privacy', new Map(), routeFiles)).toBeNull();
  });
});
