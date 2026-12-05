import { describe, expect, it } from 'vitest';
import { runKeyout } from './run';

const raster = (pixels: number[][]) => ({ width: pixels.length, height: 1, data: Uint8ClampedArray.from(pixels.flat()) });

describe('runKeyout', () => {
  it('reports the share of the picture cleared', () => {
    const r = raster([[255, 255, 255, 255], [10, 10, 10, 255]]);
    const out = runKeyout({ kind: 'remove', raster: r, options: { key: [255, 255, 255], tolerance: 0.1, feather: 0, connected: false } });
    expect(out.share).toBe(0.5);
  });
  it('counts what the green screen left clear', () => {
    const r = raster([[40, 190, 60, 255], [40, 190, 60, 255], [220, 170, 140, 255], [0, 0, 0, 255]]);
    expect(runKeyout({ kind: 'chroma', raster: r, options: { screen: 'green', strength: 'balanced', spill: true } }).share).toBe(0.5);
  });
  it('passes the signature crop box back', () => {
    const r = raster([[240, 240, 240, 255]]);
    const out = runKeyout({ kind: 'signature', raster: r, options: { ink: 'black', sensitivity: 'normal', crop: true } });
    expect(out.share).toBe(0);
    expect(out.box).toEqual({ x: 0, y: 0, w: 1, h: 1 });
  });
});
