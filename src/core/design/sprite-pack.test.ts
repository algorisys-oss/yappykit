import { describe, it, expect } from 'vitest';
import { checkSheet, packGrid, packTight, spriteCss, spriteJson, spriteNames, type Packed } from './sprite-pack';

const two = [
  { w: 64, h: 48 },
  { w: 64, h: 48 },
];

const overlaps = (p: Packed, pad: number) =>
  p.frames.some((a, i) =>
    p.frames.some((b, j) => i < j && a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad),
  );

describe('packGrid', () => {
  it('lays equal cells in a near-square grid with padding between and around them', () => {
    expect(packGrid(two, { padding: 2 })).toEqual({
      width: 134,
      height: 52,
      frames: [
        { x: 2, y: 2, w: 64, h: 48 },
        { x: 68, y: 2, w: 64, h: 48 },
      ],
    });
  });

  it('sizes every cell to the largest picture and keeps the column count asked for', () => {
    const p = packGrid([{ w: 10, h: 10 }, { w: 20, h: 5 }, { w: 5, h: 30 }], { padding: 0, columns: 1 });
    expect(p.width).toBe(20);
    expect(p.height).toBe(90);
    expect(p.frames.map((f) => f.y)).toEqual([0, 30, 60]);
  });

  it('uses no more columns than there are pictures', () => {
    expect(packGrid([{ w: 10, h: 10 }], { padding: 1, columns: 8 }).width).toBe(12);
  });
});

describe('packTight', () => {
  it('packs rows of pictures, tallest first, keeping input order in the frame list', () => {
    const boxes = [{ w: 30, h: 10 }, { w: 30, h: 40 }, { w: 30, h: 20 }];
    const p = packTight(boxes, 0);
    expect(p.frames[1]).toEqual({ x: 0, y: 0, w: 30, h: 40 });
    expect(p.frames.map((f) => [f.w, f.h])).toEqual(boxes.map((b) => [b.w, b.h]));
    expect(overlaps(p, 0)).toBe(false);
  });

  it('never overlaps, keeps the padding and stays inside the sheet', () => {
    const boxes = Array.from({ length: 40 }, (_, i) => ({ w: 8 + ((i * 7) % 50), h: 8 + ((i * 13) % 40) }));
    const p = packTight(boxes, 3);
    expect(overlaps(p, 3)).toBe(false);
    for (const f of p.frames) {
      expect(f.x).toBeGreaterThanOrEqual(3);
      expect(f.y).toBeGreaterThanOrEqual(3);
      expect(f.x + f.w + 3).toBeLessThanOrEqual(p.width);
      expect(f.y + f.h + 3).toBeLessThanOrEqual(p.height);
    }
  });

  it('wastes less space than a grid when sizes differ', () => {
    const boxes = [{ w: 100, h: 100 }, ...Array.from({ length: 12 }, () => ({ w: 20, h: 20 }))];
    const area = (p: Packed) => p.width * p.height;
    expect(area(packTight(boxes, 0))).toBeLessThan(area(packGrid(boxes, { padding: 0 })));
  });

  it('packs nothing into an empty sheet', () => {
    expect(packTight([], 2)).toEqual({ width: 0, height: 0, frames: [] });
    expect(packGrid([], { padding: 2 })).toEqual({ width: 0, height: 0, frames: [] });
  });
});

describe('spriteNames', () => {
  it('makes class-safe names from file names, unique', () => {
    expect(spriteNames(['Play Button.png', 'icons/arrow_left.PNG', 'sample-64x48.png', 'sample-64x48.png', '★.png'])).toEqual([
      'play-button',
      'arrow_left',
      'sample-64x48',
      'sample-64x48-2',
      'sprite',
    ]);
  });
});

describe('spriteCss and spriteJson', () => {
  const p = packGrid(two, { padding: 2 });
  const names = ['a', 'b'];

  it('writes a base class with the sheet and one class per sprite', () => {
    const css = spriteCss(p, names, 'sprite-sheet.png');
    expect(css).toContain('.sprite {\n  display: inline-block;\n  background-image: url("sprite-sheet.png");\n  background-repeat: no-repeat;\n}');
    expect(css).toContain('.sprite-a {\n  width: 64px;\n  height: 48px;\n  background-position: -2px -2px;\n}');
    expect(css).toContain('.sprite-b {\n  width: 64px;\n  height: 48px;\n  background-position: -68px -2px;\n}');
  });

  it('writes 0 rather than -0px for a sprite in the corner', () => {
    expect(spriteCss(packGrid(two, { padding: 0 }), names, 's.png')).toContain('background-position: 0 0;');
  });

  it('writes a JSON hash frame map with the sheet size', () => {
    const j = JSON.parse(spriteJson(p, names, 'sprite-sheet.png'));
    expect(j.frames.b).toEqual({
      frame: { x: 68, y: 2, w: 64, h: 48 },
      rotated: false,
      trimmed: false,
      spriteSourceSize: { x: 0, y: 0, w: 64, h: 48 },
      sourceSize: { w: 64, h: 48 },
    });
    expect(j.meta).toEqual({ image: 'sprite-sheet.png', size: { w: 134, h: 52 }, scale: '1' });
  });
});

describe('checkSheet', () => {
  it('stops sheets a browser cannot paint', () => {
    expect(checkSheet({ width: 134, height: 52, frames: [] })).toBeNull();
    expect(checkSheet({ width: 9000, height: 10, frames: [] })).toMatch(/8,192/);
    expect(checkSheet({ width: 8000, height: 8000, frames: [] })).toMatch(/40 million/);
  });
});
