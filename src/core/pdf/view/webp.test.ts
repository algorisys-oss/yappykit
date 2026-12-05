import { describe, it, expect } from 'vitest';
import { WEBP_PRESETS, webpName, presetById } from './webp';

describe('WebP presets', () => {
  it('are named for the outcome and rise in quality', () => {
    expect(WEBP_PRESETS.map((p) => p.label)).toEqual(['Smallest file', 'Balanced', 'Sharpest text']);
    const q = WEBP_PRESETS.map((p) => p.quality);
    expect([...q].sort((a, b) => a - b)).toEqual(q);
    for (const v of q) {
      expect(v).toBeGreaterThan(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });

  it('looks a preset up by id, falling back to Balanced', () => {
    expect(presetById('small').label).toBe('Smallest file');
    expect(presetById('nope' as never).label).toBe('Balanced');
  });
});

describe('webpName', () => {
  it('names each page after the source', () => {
    expect(webpName('report.pdf', 3)).toBe('report-p3.webp');
    expect(webpName('Scan.PDF', 12)).toBe('Scan-p12.webp');
  });
});
