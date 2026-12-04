import { describe, expect, it } from 'vitest';
import { blobPath, blobRadius, blobSvg, seededRandom } from './blob';

describe('seededRandom', () => {
  it('gives the same numbers for the same seed and different ones otherwise', () => {
    const a = seededRandom('moss');
    const b = seededRandom('moss');
    const c = seededRandom('fern');
    const xs = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(xs);
    expect(c()).not.toBe(xs[0]);
    for (const x of xs) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
});

const percents = (css: string) => [...css.matchAll(/(\d+)%/g)].map((m) => Number(m[1]));

describe('blobRadius', () => {
  it('is a circle with no wildness', () => {
    expect(blobRadius('any', 0)).toBe('50% 50% 50% 50% / 50% 50% 50% 50%');
  });

  it('is the same blob for the same seed', () => {
    expect(blobRadius('moss', 60)).toBe(blobRadius('moss', 60));
    expect(blobRadius('moss', 60)).not.toBe(blobRadius('fern', 60));
  });

  it('keeps each edge summing to 100%, so no corner curve is squashed by the browser', () => {
    const [a, b, c, d, e, f, g, h] = percents(blobRadius('moss', 100));
    expect(a! + b!).toBe(100);
    expect(c! + d!).toBe(100);
    expect(e! + h!).toBe(100);
    expect(f! + g!).toBe(100);
  });

  it('stays within 10% and 90% at full wildness', () => {
    for (const seed of ['a', 'b', 'c', 'd', 'e', 'f']) {
      for (const p of percents(blobRadius(seed, 100))) {
        expect(p).toBeGreaterThanOrEqual(10);
        expect(p).toBeLessThanOrEqual(90);
      }
    }
  });
});

describe('blobPath', () => {
  it('draws one closed curve with a segment per point', () => {
    const d = blobPath('moss', 6, 50);
    expect(d.startsWith('M')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
    expect(d.match(/C/g)).toHaveLength(6);
  });

  it('is the same path for the same seed', () => {
    expect(blobPath('moss', 7, 40)).toBe(blobPath('moss', 7, 40));
    expect(blobPath('moss', 7, 40)).not.toBe(blobPath('fern', 7, 40));
  });

  it('keeps every point inside the 200 by 200 box', () => {
    const nums = blobPath('wild', 12, 100).match(/-?\d+(\.\d+)?/g)!.map(Number);
    for (const n of nums) {
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThanOrEqual(200);
    }
  });
});

describe('blobSvg', () => {
  it('wraps the path in a standalone SVG', () => {
    expect(blobSvg('M0 0Z', '#ff7a45')).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><path d="M0 0Z" fill="#ff7a45"/></svg>',
    );
  });
});
