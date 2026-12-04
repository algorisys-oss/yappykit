import { describe, expect, it } from 'vitest';
import { splitPlans, tileName, tileRects } from './split';

describe('tileRects', () => {
  it('shares out leftover pixels so the tiles meet exactly', () => {
    expect(tileRects(64, 48, 3, 1)).toEqual([
      { x: 0, y: 0, w: 21, h: 48 },
      { x: 21, y: 0, w: 22, h: 48 },
      { x: 43, y: 0, w: 21, h: 48 },
    ]);
  });
  it('lists a grid in reading order', () => {
    const r = tileRects(30, 30, 3, 3);
    expect(r).toHaveLength(9);
    expect(r[1]).toEqual({ x: 10, y: 0, w: 10, h: 10 });
    expect(r[3]).toEqual({ x: 0, y: 10, w: 10, h: 10 });
    expect(r[8]).toEqual({ x: 20, y: 20, w: 10, h: 10 });
  });
  it('refuses more tiles than pixels', () => {
    expect(() => tileRects(2, 2, 3, 1)).toThrow(/3 columns/);
  });
});

describe('splitPlans and tileName', () => {
  it('draws each tile at the canvas origin', () => {
    expect(splitPlans(64, 48, 3, 1)[1]).toEqual({
      width: 22,
      height: 48,
      layers: [{ image: 0, src: { x: 21, y: 0, w: 22, h: 48 }, dest: { x: 0, y: 0, w: 22, h: 48 } }],
    });
  });
  it('numbers the files so they sort in reading order', () => {
    expect(tileName('pano.jpg', 0, 3, 'jpg')).toBe('pano-split-1.jpg');
    expect(tileName('pano.jpg', 9, 12, 'jpg')).toBe('pano-split-10.jpg');
    expect(tileName('pano.jpg', 0, 12, 'jpg')).toBe('pano-split-01.jpg');
  });
});
