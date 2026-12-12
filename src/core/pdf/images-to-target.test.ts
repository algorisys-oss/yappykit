import { describe, expect, it } from 'vitest';
import { basePixels, effectiveDpi, TARGET_DPI } from './images-to-target';
import { layoutPage, MARGIN_PT } from './from-images';

describe('basePixels', () => {
  it('caps a big phone photo at what the A4 page can show at the target DPI', () => {
    // 4000 x 3000 lands on landscape A4 inside the margin: 770 pt wide at most.
    const layout = layoutPage(4000, 3000, 'a4', MARGIN_PT);
    const px = basePixels(4000, 3000, layout.draw.width, layout.draw.height);
    expect(px.width).toBe(Math.round((layout.draw.width / 72) * TARGET_DPI));
    expect(px.width).toBeLessThan(4000);
    // The shape survives the cap.
    expect(px.width / px.height).toBeCloseTo(4000 / 3000, 2);
  });

  it('never enlarges a picture smaller than that', () => {
    const layout = layoutPage(600, 800, 'a4', MARGIN_PT);
    expect(basePixels(600, 800, layout.draw.width, layout.draw.height)).toEqual({ width: 600, height: 800 });
  });

  it('keeps at least one pixel on a sliver', () => {
    const px = basePixels(5000, 1, 500, 0.1);
    expect(px.height).toBe(1);
  });
});

describe('effectiveDpi', () => {
  it('is pixels across over inches across', () => {
    expect(effectiveDpi(1654, 595.28)).toBe(200);
    expect(effectiveDpi(827, 595.28)).toBe(100);
  });
});
