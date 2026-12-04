import { describe, it, expect } from 'vitest';
import { parseResolution, screenSize } from './resolution-input';

describe('reading a resolution', () => {
  it('reads width and height with any common separator', () => {
    expect(parseResolution('1920x1080')).toEqual({ width: 1920, height: 1080 });
    expect(parseResolution('1920 × 1080')).toEqual({ width: 1920, height: 1080 });
    expect(parseResolution('3,840 * 2,160')).toEqual({ width: 3840, height: 2160 });
    expect(parseResolution('6000 by 4000 px')).toEqual({ width: 6000, height: 4000 });
  });

  it('knows the common names', () => {
    expect(parseResolution('4K')).toEqual({ width: 3840, height: 2160 });
    expect(parseResolution('1080p')).toEqual({ width: 1920, height: 1080 });
    expect(parseResolution('1440p')).toEqual({ width: 2560, height: 1440 });
    expect(parseResolution('720p')).toEqual({ width: 1280, height: 720 });
  });

  it('returns null while empty', () => {
    expect(parseResolution(' ')).toBeNull();
  });

  it('says what it wants when it cannot read the text', () => {
    expect(() => parseResolution('1920')).toThrow('Type a width and a height, such as 1920 x 1080, or a name such as 4K.');
    expect(() => parseResolution('19.5 x 10')).toThrow(/whole numbers/);
    expect(() => parseResolution('0 x 10')).toThrow(/whole numbers/);
  });
});

describe('physical screen size from the diagonal', () => {
  it('splits the diagonal by the pixel shape', () => {
    const s = screenSize(1920, 1080, 27);
    expect(s.widthIn).toBeCloseTo(23.533, 3);
    expect(s.heightIn).toBeCloseTo(13.237, 3);
    expect(s.widthCm).toBeCloseTo(59.773, 3);
  });

  it('refuses a diagonal of zero', () => {
    expect(() => screenSize(1920, 1080, 0)).toThrow(/more than zero/);
  });
});
