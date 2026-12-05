import { describe, it, expect } from 'vitest';
import {
  normalizeRotation,
  visibleBox,
  viewerSize,
  toUser,
  rectToUser,
  anchorText,
  centredText,
  placeText,
  placeForm,
  fitInto,
  fitTurnedText,
  expandBox,
  insetBox,
  type PageFrame,
} from './geometry';

const A4 = { x: 0, y: 0, width: 595.28, height: 841.89 };
const frame = (rotation: 0 | 90 | 180 | 270, box = { x: 10, y: 20, width: 200, height: 300 }): PageFrame => ({ box, rotation });

const close = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  expect(a.x).toBeCloseTo(b.x, 6);
  expect(a.y).toBeCloseTo(b.y, 6);
};

describe('normalizeRotation', () => {
  it('folds any multiple of 90 into 0 to 270', () => {
    expect(normalizeRotation(0)).toBe(0);
    expect(normalizeRotation(450)).toBe(90);
    expect(normalizeRotation(-90)).toBe(270);
    expect(normalizeRotation(-180)).toBe(180);
  });

  it('treats a value that is not a multiple of 90 as no rotation, as viewers do', () => {
    expect(normalizeRotation(45)).toBe(0);
  });
});

describe('visibleBox', () => {
  it('is the CropBox when it sits inside the MediaBox', () => {
    expect(visibleBox(A4, { x: 50, y: 60, width: 100, height: 200 })).toEqual({ x: 50, y: 60, width: 100, height: 200 });
  });

  it('clips a CropBox that runs past the MediaBox', () => {
    expect(visibleBox({ x: 0, y: 0, width: 100, height: 100 }, { x: -20, y: 50, width: 200, height: 200 })).toEqual({
      x: 0,
      y: 50,
      width: 100,
      height: 50,
    });
  });

  it('falls back to the MediaBox when the two do not overlap', () => {
    expect(visibleBox({ x: 0, y: 0, width: 100, height: 100 }, { x: 200, y: 200, width: 10, height: 10 })).toEqual({
      x: 0,
      y: 0,
      width: 100,
      height: 100,
    });
  });
});

describe('viewerSize', () => {
  it('swaps width and height for a quarter turn', () => {
    expect(viewerSize(frame(0))).toEqual({ width: 200, height: 300 });
    expect(viewerSize(frame(90))).toEqual({ width: 300, height: 200 });
    expect(viewerSize(frame(180))).toEqual({ width: 200, height: 300 });
    expect(viewerSize(frame(270))).toEqual({ width: 300, height: 200 });
  });
});

describe('toUser', () => {
  // The displayed bottom-left corner of the page, for each rotation, in user space.
  it('maps the displayed bottom-left corner to the right corner of the box', () => {
    close(toUser(frame(0), 0, 0), { x: 10, y: 20 });
    close(toUser(frame(90), 0, 0), { x: 210, y: 20 });
    close(toUser(frame(180), 0, 0), { x: 210, y: 320 });
    close(toUser(frame(270), 0, 0), { x: 10, y: 320 });
  });

  it('maps the displayed top-right corner to the opposite corner', () => {
    close(toUser(frame(0), 200, 300), { x: 210, y: 320 });
    close(toUser(frame(90), 300, 200), { x: 10, y: 320 });
    close(toUser(frame(180), 200, 300), { x: 10, y: 20 });
    close(toUser(frame(270), 300, 200), { x: 210, y: 20 });
  });
});

describe('rectToUser', () => {
  it('turns a displayed rectangle into the user-space box it covers', () => {
    // The displayed top strip, 10 tall, of a page turned a quarter clockwise is
    // the left strip of the unrotated box.
    expect(rectToUser(frame(90), { x: 0, y: 190, width: 300, height: 10 })).toEqual({ x: 10, y: 20, width: 10, height: 300 });
  });
});

describe('anchorText', () => {
  const v = { width: 600, height: 800 };
  it('places a label in each corner and centre, margin from the edges', () => {
    expect(anchorText(v, 'bottom-left', 50, 7, 20)).toEqual({ x: 20, y: 20 });
    expect(anchorText(v, 'bottom-center', 50, 7, 20)).toEqual({ x: 275, y: 20 });
    expect(anchorText(v, 'bottom-right', 50, 7, 20)).toEqual({ x: 530, y: 20 });
    expect(anchorText(v, 'top-left', 50, 7, 20)).toEqual({ x: 20, y: 773 });
    expect(anchorText(v, 'top-center', 50, 7, 20)).toEqual({ x: 275, y: 773 });
    expect(anchorText(v, 'top-right', 50, 7, 20)).toEqual({ x: 530, y: 773 });
  });
});

describe('centredText', () => {
  it('puts unrotated text centred on the page', () => {
    close(centredText({ width: 600, height: 800 }, 200, 50, 0), { x: 200, y: 375 });
  });

  it('puts text at 90 degrees centred on the page too', () => {
    // Rotated a quarter anticlockwise, the text runs up the page; its middle stays on the centre.
    close(centredText({ width: 600, height: 800 }, 200, 50, 90), { x: 325, y: 300 });
  });
});

describe('placeText', () => {
  it('turns text by the page rotation so it reads upright on screen', () => {
    expect(placeText(frame(0), { x: 5, y: 6 }).rotate).toBe(0);
    expect(placeText(frame(90), { x: 5, y: 6 }).rotate).toBe(90);
    expect(placeText(frame(270), { x: 5, y: 6 }, 30).rotate).toBe(300);
  });

  it('moves the origin into user space', () => {
    const p = placeText(frame(90), { x: 5, y: 6 });
    close(p, { x: 210 - 6, y: 20 + 5 });
  });
});

describe('placeForm', () => {
  it('draws an unrotated page at the target corner', () => {
    expect(placeForm(frame(0), 0.5, { x: 30, y: 40 })).toEqual({ x: 30, y: 40, rotate: 0 });
  });

  // pdf-lib turns a drawn page anticlockwise by `rotate` about (x, y). A page
  // shown a quarter turn clockwise is drawn at -90, and its box then hangs
  // below the origin, so the origin moves up by the scaled width.
  it('lifts the origin so a turned page still lands with its corner on the target', () => {
    expect(placeForm(frame(90), 0.5, { x: 30, y: 40 })).toEqual({ x: 30, y: 40 + 100, rotate: 270 });
    expect(placeForm(frame(180), 0.5, { x: 30, y: 40 })).toEqual({ x: 30 + 100, y: 40 + 150, rotate: 180 });
    expect(placeForm(frame(270), 0.5, { x: 30, y: 40 })).toEqual({ x: 30 + 150, y: 40, rotate: 90 });
  });
});

describe('fitInto', () => {
  it('scales to the tighter side and centres the rest', () => {
    expect(fitInto({ width: 100, height: 200 }, { x: 0, y: 0, width: 100, height: 100 })).toEqual({
      scale: 0.5,
      x: 25,
      y: 0,
      width: 50,
      height: 100,
    });
  });

  it('can scale up as well as down', () => {
    expect(fitInto({ width: 50, height: 50 }, { x: 10, y: 10, width: 100, height: 200 }).scale).toBe(2);
  });
});

describe('expandBox', () => {
  it('grows an upright page on each side by its own margin', () => {
    expect(expandBox(frame(0), { top: 1, right: 2, bottom: 3, left: 4 })).toEqual({ x: 6, y: 17, width: 206, height: 304 });
  });

  it('adds the displayed top margin to the side that shows at the top', () => {
    // At 90 degrees the displayed top is the user-space left edge.
    expect(expandBox(frame(90), { top: 10, right: 0, bottom: 0, left: 0 })).toEqual({ x: 0, y: 20, width: 210, height: 300 });
  });
});

describe('insetBox', () => {
  it('takes each displayed margin off the side that shows there', () => {
    expect(insetBox(frame(0), { top: 1, right: 2, bottom: 3, left: 4 })).toEqual({ x: 14, y: 23, width: 194, height: 296 });
    expect(insetBox(frame(180), { top: 10, right: 0, bottom: 0, left: 0 })).toEqual({ x: 10, y: 30, width: 200, height: 290 });
  });

  it('refuses margins that leave nothing to show', () => {
    expect(insetBox(frame(0), { top: 150, right: 0, bottom: 150, left: 0 })).toBeNull();
    expect(insetBox(frame(0), { top: 0, right: -5, bottom: 0, left: 0 })).toBeNull();
  });
});

describe('fitTurnedText', () => {
  const page = { width: 600, height: 800 };
  const turnedBox = (size: number, angle: number) => {
    const t = (angle * Math.PI) / 180;
    const w = 3 * size;
    const h = 0.7 * size;
    return { width: w * Math.cos(t) + h * Math.sin(t), height: w * Math.sin(t) + h * Math.cos(t) };
  };

  it('sizes flat text to the share of the width', () => {
    expect(fitTurnedText(3, 0.7, 0, page, 0.5)).toBeCloseTo(100, 6);
  });

  it('keeps the whole turned text, height included, inside the share of the page', () => {
    for (const angle of [30, 53.13, 90]) {
      const size = fitTurnedText(3, 0.7, angle, page, 0.8);
      const box = turnedBox(size, angle);
      expect(box.width).toBeLessThanOrEqual(480 + 1e-6);
      expect(box.height).toBeLessThanOrEqual(640 + 1e-6);
      expect(Math.max(box.width / 480, box.height / 640)).toBeCloseTo(1, 6);
    }
  });
});
