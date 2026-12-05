import { describe, expect, it } from 'vitest';
import { applyMatrix } from '../geometry/plan';
import { anchorBox, batchName, batchPlan, batchOutputType, NO_STEPS, summarise, type BatchSteps } from './plan';

const S = { width: 64, height: 48 };
const steps = (over: Partial<BatchSteps>): BatchSteps => ({ ...NO_STEPS, ...over });
const at = (p: ReturnType<typeof batchPlan>, x: number, y: number) => {
  const r = applyMatrix(p.plan.layers[0]!.matrix!, x, y);
  return { x: Math.round(r.x * 1000) / 1000 + 0, y: Math.round(r.y * 1000) / 1000 + 0 };
};

describe('anchorBox', () => {
  it('takes the largest box of the ratio, placed by the anchor', () => {
    expect(anchorBox(64, 48, 1, 'centre')).toEqual({ x: 8, y: 0, w: 48, h: 48 });
    expect(anchorBox(64, 48, 1, 'left')).toEqual({ x: 0, y: 0, w: 48, h: 48 });
    expect(anchorBox(64, 48, 1, 'top-right')).toEqual({ x: 16, y: 0, w: 48, h: 48 });
    // 16:9 on 64 × 48 keeps the width: 64 / (16 / 9) = 36 tall.
    expect(anchorBox(64, 48, 16 / 9, 'top')).toEqual({ x: 0, y: 0, w: 64, h: 36 });
    expect(anchorBox(64, 48, 16 / 9, 'bottom')).toEqual({ x: 0, y: 12, w: 64, h: 36 });
    expect(anchorBox(64, 48, 16 / 9, 'centre')).toEqual({ x: 0, y: 6, w: 64, h: 36 });
  });
  it('never returns an empty box', () => {
    expect(anchorBox(1, 1000, 100, 'centre')).toEqual({ x: 0, y: 499, w: 1, h: 1 });
  });
});

describe('batchPlan', () => {
  it('draws the picture unchanged when there is nothing to do', () => {
    const p = batchPlan(S, NO_STEPS);
    expect([p.width, p.height]).toEqual([64, 48]);
    expect(at(p, 0, 0)).toEqual({ x: 0, y: 0 });
    expect(at(p, 64, 48)).toEqual({ x: 64, y: 48 });
    expect(p.enlarged).toBe(false);
    expect(p.cropped).toBe(false);
  });

  it('turns clockwise and swaps the sides', () => {
    const p = batchPlan(S, steps({ turn: 90 }));
    expect([p.width, p.height]).toEqual([48, 64]);
    // The top-left corner goes to the top-right.
    expect(at(p, 0, 0)).toEqual({ x: 48, y: 0 });
    expect(at(p, 64, 48)).toEqual({ x: 0, y: 64 });
    const q = batchPlan(S, steps({ turn: 270 }));
    expect(at(q, 0, 0)).toEqual({ x: 0, y: 64 });
    const h = batchPlan(S, steps({ turn: 180 }));
    expect([h.width, h.height]).toEqual([64, 48]);
    expect(at(h, 0, 0)).toEqual({ x: 64, y: 48 });
  });

  it('mirrors and flips what is seen after the turn', () => {
    expect(at(batchPlan(S, steps({ mirror: true })), 0, 0)).toEqual({ x: 64, y: 0 });
    expect(at(batchPlan(S, steps({ flip: true })), 0, 0)).toEqual({ x: 0, y: 48 });
    // Turned right, then mirrored: the top-left corner ends up back at the left.
    expect(at(batchPlan(S, steps({ turn: 90, mirror: true })), 0, 0)).toEqual({ x: 0, y: 0 });
  });

  it('crops to a ratio of the turned picture', () => {
    const p = batchPlan(S, steps({ crop: { ratio: 1, anchor: 'centre' } }));
    expect([p.width, p.height]).toEqual([48, 48]);
    expect(at(p, 8, 0)).toEqual({ x: 0, y: 0 });
    expect(p.cropped).toBe(true);
    // Upright 48 × 64 at 4:5 keeps the width and 60 of the height.
    const q = batchPlan(S, steps({ turn: 90, crop: { ratio: 4 / 5, anchor: 'centre' } }));
    expect([q.width, q.height]).toEqual([48, 60]);
  });

  it('fits within a box and does not enlarge unless asked', () => {
    expect(batchPlan(S, steps({ resize: { kind: 'fit', width: 32, height: null, enlarge: false } }))).toMatchObject({ width: 32, height: 24 });
    expect(batchPlan(S, steps({ resize: { kind: 'fit', width: 100, height: 12, enlarge: false } }))).toMatchObject({ width: 16, height: 12 });
    const small = batchPlan(S, steps({ resize: { kind: 'fit', width: 1000, height: 1000, enlarge: false } }));
    expect(small).toMatchObject({ width: 64, height: 48, enlarged: false, kept: true });
    const big = batchPlan(S, steps({ resize: { kind: 'fit', width: 1000, height: null, enlarge: true } }));
    expect(big).toMatchObject({ width: 1000, height: 750, enlarged: true });
    expect(at(big, 64, 48)).toEqual({ x: 1000, y: 750 });
  });

  it('makes an exact size by cropping to its shape, never stretching', () => {
    const p = batchPlan(S, steps({ resize: { kind: 'exact', width: 24, height: 24, anchor: 'centre' } }));
    expect(p).toMatchObject({ width: 24, height: 24, cropped: true, enlarged: false });
    // Source x 8 to 56 maps onto 0 to 24: half scale.
    expect(at(p, 8, 0)).toEqual({ x: 0, y: 0 });
    expect(at(p, 56, 48)).toEqual({ x: 24, y: 24 });
    expect(batchPlan(S, steps({ resize: { kind: 'exact', width: 128, height: 96, anchor: 'centre' } }))).toMatchObject({ cropped: false, enlarged: true });
  });

  it('scales by a percentage', () => {
    expect(batchPlan(S, steps({ resize: { kind: 'percent', percent: 50 } }))).toMatchObject({ width: 32, height: 24 });
    expect(batchPlan({ width: 3, height: 3 }, steps({ resize: { kind: 'percent', percent: 1 } }))).toMatchObject({ width: 1, height: 1 });
  });

  it('paints a white ground for JPEG, which has no transparency', () => {
    expect(batchPlan(S, NO_STEPS, 'image/jpeg').plan.background).toBe('#ffffff');
    expect(batchPlan(S, NO_STEPS, 'image/png').plan.background).toBeUndefined();
  });
});

describe('batchOutputType', () => {
  it('keeps a format a browser can write, else picks one', () => {
    expect(batchOutputType('image/jpeg', 'keep')).toBe('image/jpeg');
    expect(batchOutputType('image/heic', 'keep')).toBe('image/jpeg');
    expect(batchOutputType('image/gif', 'keep')).toBe('image/png');
    expect(batchOutputType('image/png', 'image/webp')).toBe('image/webp');
  });
});

describe('batchName', () => {
  it('names each file for the tool and keeps names apart', () => {
    expect(batchName(['a.jpg', 'a.png', 'b.heic'], 'resized', ['jpg', 'jpg', 'jpg'])).toEqual(['a-resized.jpg', 'a-resized-2.jpg', 'b-resized.jpg']);
  });
});

describe('summarise', () => {
  it('counts what happened across the batch', () => {
    const plans = [
      batchPlan(S, steps({ resize: { kind: 'fit', width: 32, height: null, enlarge: false } })),
      batchPlan({ width: 20, height: 10 }, steps({ resize: { kind: 'fit', width: 32, height: null, enlarge: false } })),
    ];
    expect(summarise(plans)).toEqual({ count: 2, kept: 1, enlarged: 0, cropped: 0, sizes: ['32 × 24', '20 × 10'] });
  });
});
