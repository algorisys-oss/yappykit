import { describe, it, expect } from 'vitest';
import { aspectRatio, describeResolution, pixelDensity, printSize } from './resolution';

describe('aspect ratio', () => {
  it('simplifies exactly and names the common ratio', () => {
    expect(aspectRatio(1920, 1080)).toEqual({ exact: '16:9', common: '16:9', decimal: 1.7778 });
    expect(aspectRatio(6000, 4000)).toMatchObject({ exact: '3:2', common: '3:2' });
    expect(aspectRatio(1080, 1920)).toMatchObject({ exact: '9:16', common: '9:16' });
  });

  it('names a near miss as approximately the common ratio', () => {
    expect(aspectRatio(1366, 768)).toMatchObject({ exact: '683:384', common: '16:9 (approx.)' });
    expect(aspectRatio(2560, 1080)).toMatchObject({ exact: '64:27', common: '21:9 (approx.)' });
  });

  it('gives no name when nothing is close', () => {
    expect(aspectRatio(1000, 137).common).toBeNull();
  });
});

describe('pixel density and print size', () => {
  it('works out pixels per inch from the diagonal', () => {
    expect(pixelDensity(1920, 1080, 24)).toBeCloseTo(91.79, 2);
    expect(pixelDensity(3840, 2160, 27)).toBeCloseTo(163.18, 2);
  });

  it('works out print size at a dpi', () => {
    const p = printSize(6000, 4000, 300);
    expect(p.widthIn).toBe(20);
    expect(p.heightIn).toBeCloseTo(13.333, 3);
    expect(p.widthCm).toBeCloseTo(50.8, 6);
  });

  it('counts megapixels', () => {
    expect(describeResolution(6000, 4000).megapixels).toBe(24);
    expect(describeResolution(1920, 1080).pixels).toBe(2_073_600);
  });
});
