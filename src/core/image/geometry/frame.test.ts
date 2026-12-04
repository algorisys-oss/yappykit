import { describe, expect, it } from 'vitest';
import { borderPx, framePlan } from './frame';

describe('borderPx', () => {
  it('is a share of the long side', () => {
    expect(borderPx(64, 48, 0)).toBe(0);
    expect(borderPx(64, 48, 0.02)).toBe(1);
    expect(borderPx(1080, 1350, 0.05)).toBe(68);
  });
});

describe('framePlan', () => {
  it('adds the border on every side', () => {
    const p = framePlan(64, 48, { border: 5, ratio: null, colour: '#fff' });
    expect([p.width, p.height]).toEqual([74, 58]);
    expect(p.layers[0]!.dest).toEqual({ x: 5, y: 5, w: 64, h: 48 });
    expect(p.background).toBe('#fff');
  });
  it('pads a landscape photo to a square without cropping it', () => {
    const p = framePlan(64, 48, { border: 0, ratio: [1, 1], colour: '#fff' });
    expect([p.width, p.height]).toEqual([64, 64]);
    expect(p.layers[0]!.dest).toEqual({ x: 0, y: 8, w: 64, h: 48 });
  });
  it('pads to 4:5 portrait, and a tall photo sideways', () => {
    expect(framePlan(64, 48, { border: 0, ratio: [4, 5], colour: '#fff' })).toMatchObject({ width: 64, height: 80 });
    const tall = framePlan(48, 96, { border: 0, ratio: [4, 5], colour: '#fff' });
    expect([tall.width, tall.height]).toEqual([77, 96]);
    expect(tall.layers[0]!.dest).toEqual({ x: 15, y: 0, w: 48, h: 96 });
  });
  it('pads after the border, so the border is always even', () => {
    const p = framePlan(64, 48, { border: 1, ratio: [1, 1], colour: '#000' });
    expect([p.width, p.height]).toEqual([66, 66]);
    expect(p.layers[0]!.dest).toEqual({ x: 1, y: 9, w: 64, h: 48 });
  });
  it('leaves a photo that already has the shape alone', () => {
    expect(framePlan(1080, 1350, { border: 0, ratio: [4, 5], colour: '#fff' })).toMatchObject({ width: 1080, height: 1350 });
  });
});
