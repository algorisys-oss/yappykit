import { describe, expect, it } from 'vitest';
import { FORMATS, formatById, keepInside, imageName } from './sizes';

describe('social image sizes', () => {
  it('has the exact pixel size of each platform', () => {
    const size = (id: string) => {
      const f = formatById(id);
      return `${f.width}x${f.height}`;
    };
    expect(size('og')).toBe('1200x630');
    expect(size('instagram-square')).toBe('1080x1080');
    expect(size('instagram-portrait')).toBe('1080x1350');
    expect(size('instagram-story')).toBe('1080x1920');
    expect(size('linkedin-banner')).toBe('1584x396');
    expect(size('linkedin-post')).toBe('1200x627');
    expect(size('x-header')).toBe('1500x500');
    expect(size('x-post')).toBe('1600x900');
    expect(size('youtube-banner')).toBe('2560x1440');
    expect(size('youtube-thumbnail')).toBe('1280x720');
  });

  it('gives each format a unique id', () => {
    expect(new Set(FORMATS.map((f) => f.id)).size).toBe(FORMATS.length);
  });

  it('puts the YouTube banner safe area, 1546 x 423, in the centre', () => {
    expect(keepInside(formatById('youtube-banner'))).toEqual({ x: 507, y: 508, w: 1546, h: 423 });
  });

  it('keeps story text out of the top and bottom 250 pixels', () => {
    expect(keepInside(formatById('instagram-story'))).toEqual({ x: 0, y: 250, w: 1080, h: 1420 });
  });

  it('uses the whole picture when a format has no area to keep inside', () => {
    expect(keepInside(formatById('og'))).toEqual({ x: 0, y: 0, w: 1200, h: 630 });
  });

  it('keeps every zone inside its picture', () => {
    for (const f of FORMATS) {
      for (const z of f.zones) {
        expect(z.x).toBeGreaterThanOrEqual(0);
        expect(z.y).toBeGreaterThanOrEqual(0);
        expect(z.x + z.w).toBeLessThanOrEqual(f.width);
        expect(z.y + z.h).toBeLessThanOrEqual(f.height);
      }
    }
  });

  it('states the YouTube file limits', () => {
    expect(formatById('youtube-thumbnail').maxBytes).toBe(2 * 1024 * 1024);
    expect(formatById('youtube-banner').maxBytes).toBe(6 * 1024 * 1024);
  });

  it('names a download from the title and the size', () => {
    expect(imageName('Launch day!', formatById('og'), 'png')).toBe('launch-day-1200x630.png');
    expect(imageName('  ', formatById('x-post'), 'jpg')).toBe('social-image-1600x900.jpg');
    expect(imageName('Ünïcode — café', formatById('og'), 'png')).toBe('unicode-cafe-1200x630.png');
    expect(imageName('a'.repeat(100), formatById('og'), 'png')).toBe(`${'a'.repeat(48)}-1200x630.png`);
  });
});
