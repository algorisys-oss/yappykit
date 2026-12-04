import { describe, it, expect } from 'vitest';
import { MAX_PIXELS, MAX_SIDE, PREVIEW_SIDE, checkSize, effectFileName, outputFormatFor, previewSize } from './plan';

describe('outputFormatFor', () => {
  it('keeps JPEG, PNG and WebP as they came', () => {
    expect(outputFormatFor('image/jpeg')).toBe('image/jpeg');
    expect(outputFormatFor('image/png')).toBe('image/png');
    expect(outputFormatFor('image/webp')).toBe('image/webp');
  });

  it('falls back to PNG for formats a browser cannot write', () => {
    expect(outputFormatFor('image/heic')).toBe('image/png');
    expect(outputFormatFor('image/gif')).toBe('image/png');
    expect(outputFormatFor('')).toBe('image/png');
  });
});

describe('effectFileName', () => {
  it('adds the effect after the name, before the extension', () => {
    expect(effectFileName('sample-64x48.png', 'grayscale', 'image/png')).toBe('sample-64x48-grayscale.png');
    expect(effectFileName('IMG_1.JPEG', 'sepia', 'image/jpeg')).toBe('IMG_1-sepia.jpg');
    expect(effectFileName('photo.heic', 'blur', 'image/png')).toBe('photo-blur.png');
    expect(effectFileName('noext', 'invert', 'image/webp')).toBe('noext-invert.webp');
  });
});

describe('previewSize', () => {
  it('caps the long side and keeps the shape', () => {
    expect(PREVIEW_SIDE).toBe(800);
    expect(previewSize(4000, 3000)).toEqual({ width: 800, height: 600, scale: 0.2 });
    expect(previewSize(1000, 4000)).toEqual({ width: 200, height: 800, scale: 0.2 });
  });

  it('never enlarges a small image', () => {
    expect(previewSize(64, 48)).toEqual({ width: 64, height: 48, scale: 1 });
  });
});

describe('checkSize', () => {
  it('accepts an ordinary photo', () => {
    expect(checkSize(4032, 3024)).toBeNull();
  });

  it('refuses a side over the limit', () => {
    expect(checkSize(MAX_SIDE + 1, 10)).toMatch(/10,001 × 10/);
  });

  it('refuses too many pixels and says how many', () => {
    expect(MAX_PIXELS).toBe(24_000_000);
    expect(checkSize(6000, 5000)).toMatch(/30 megapixels/);
  });
});
