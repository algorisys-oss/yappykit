import { describe, it, expect } from 'vitest';
import {
  normRotation,
  visualSize,
  visualToUser,
  rectToPdf,
  pointToPdf,
  nudge,
  toFields,
  fromFields,
  type PageBox,
} from './geometry';

const apply = (m: number[], x: number, y: number) => [m[0]! * x + m[2]! * y + m[4]!, m[1]! * x + m[3]! * y + m[5]!];

/** A portrait page whose crop box does not start at the origin, as scanners often write. */
const box = (rotate: number): PageBox => ({ x: 10, y: 20, width: 600, height: 800, rotate });

describe('normRotation', () => {
  it('folds any multiple of 90 into 0..270', () => {
    expect([0, 90, -90, 450, 720, -180].map(normRotation)).toEqual([0, 90, 270, 90, 0, 180]);
  });
});

describe('visualSize', () => {
  it('swaps width and height for a page turned on its side', () => {
    expect(visualSize(box(0))).toEqual({ width: 600, height: 800 });
    expect(visualSize(box(90))).toEqual({ width: 800, height: 600 });
    expect(visualSize(box(270))).toEqual({ width: 800, height: 600 });
  });
});

describe('visualToUser', () => {
  // Where the corner a reader sees at bottom left, and the one at top right, sit in the file.
  const corners = (rotate: number) => {
    const m = visualToUser(box(rotate));
    const v = visualSize(box(rotate));
    return [apply(m, 0, 0), apply(m, v.width, v.height)];
  };

  it('only shifts an unrotated page by its crop box origin', () => {
    expect(corners(0)).toEqual([[10, 20], [610, 820]]);
  });

  it('maps a page shown turned 90 degrees clockwise', () => {
    // Turned clockwise, the file's bottom right corner is what the reader sees at bottom left.
    expect(corners(90)).toEqual([[610, 20], [10, 820]]);
  });

  it('maps a page shown upside down', () => {
    expect(corners(180)).toEqual([[610, 820], [10, 20]]);
  });

  it('maps a page shown turned 270 degrees', () => {
    expect(corners(270)).toEqual([[10, 820], [610, 20]]);
  });
});

describe('rectToPdf and pointToPdf', () => {
  it('turn top-left fractions into points measured up from the bottom', () => {
    expect(rectToPdf({ x: 0.1, y: 0.25, w: 0.5, h: 0.25 }, 600, 800)).toEqual({ x: 60, y: 400, w: 300, h: 200 });
    expect(pointToPdf({ x: 0.5, y: 0 }, 600, 800)).toEqual({ x: 300, y: 800 });
  });
});

describe('nudge', () => {
  const r = { x: 0.5, y: 0.5, w: 0.2, h: 0.1 };

  it('moves with the arrow keys and stays on the page', () => {
    expect(nudge(r, 'ArrowLeft', false, 0.1)).toEqual({ ...r, x: 0.4 });
    expect(nudge({ ...r, x: 0.75 }, 'ArrowRight', false, 0.1)).toEqual({ ...r, x: 0.8 });
    expect(nudge({ ...r, y: 0 }, 'ArrowUp', false, 0.1)).toEqual({ ...r, y: 0 });
  });

  it('resizes with Shift, never below the smallest size or past the page edge', () => {
    expect(nudge(r, 'ArrowRight', true, 0.1)).toEqual({ ...r, w: 0.30000000000000004 });
    expect(nudge(r, 'ArrowUp', true, 0.5).h).toBeCloseTo(0.005);
    expect(nudge(r, 'ArrowDown', true, 0.9).h).toBeCloseTo(0.5);
  });

  it('keeps the shape when asked, so a signature does not stretch', () => {
    const out = nudge(r, 'ArrowRight', true, 0.1, 0.5);
    expect(out.w).toBeCloseTo(0.3);
    expect(out.h).toBeCloseTo(0.15);
  });
});

describe('toFields and fromFields', () => {
  it('round-trip a box through points measured from the top left', () => {
    const r = { x: 0.1, y: 0.25, w: 0.5, h: 0.125 };
    expect(toFields(r, 600, 800)).toEqual({ left: 60, top: 200, width: 300, height: 100 });
    expect(fromFields({ left: 60, top: 200, width: 300, height: 100 }, 600, 800)).toEqual(r);
  });

  it('clamps typed values to the page', () => {
    const r = fromFields({ left: 500, top: -10, width: 300, height: 100 }, 600, 800);
    expect([r.x, r.y, r.h]).toEqual([500 / 600, 0, 0.125]);
    expect(r.w).toBeCloseTo(100 / 600);
  });
});
