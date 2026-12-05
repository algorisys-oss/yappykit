import { describe, expect, it } from 'vitest';
import { mockupScene, mockupName, DEFAULTS, type MockupOptions } from './frames';
import type { Op } from './draw';

const opts = (o: Partial<MockupOptions>): MockupOptions => ({ ...DEFAULTS, ...o });
const images = (ops: Op[]) => ops.filter((o) => o.op === 'image') as Extract<Op, { op: 'image' }>[];
const texts = (ops: Op[]) => ops.filter((o) => o.op === 'text') as Extract<Op, { op: 'text' }>[];

describe('window frames', () => {
  it('puts a browser bar on top and the screenshot under it at its own size', () => {
    const s = mockupScene({ width: 64, height: 48 }, opts({ kind: 'browser' }));
    expect([s.width, s.height]).toEqual([64, 92]);
    expect(images(s.ops)).toEqual([expect.objectContaining({ x: 0, y: 44, w: 64, h: 48 })]);
  });

  it('doubles the frame, never the screenshot, for a high-density capture', () => {
    const s = mockupScene({ width: 1600, height: 1000 }, opts({ kind: 'browser', density: 2 }));
    expect([s.width, s.height]).toEqual([1600, 1088]);
    expect(images(s.ops)[0]).toMatchObject({ y: 88, w: 1600, h: 1000 });
  });

  it('writes the address in the bar when there is room, and leaves it out when there is not', () => {
    const wide = mockupScene({ width: 800, height: 500 }, opts({ kind: 'browser', text: 'example.com/pricing' }));
    const t = texts(wide.ops)[0]!;
    expect(t.text).toBe('example.com/pricing');
    expect(t.maxWidth).toBeGreaterThan(0);
    expect(texts(mockupScene({ width: 64, height: 48 }, opts({ kind: 'browser', text: 'a.com' })).ops)).toEqual([]);
  });

  it('gives a macOS window three coloured buttons and a centred title', () => {
    const s = mockupScene({ width: 800, height: 500 }, opts({ kind: 'macos', text: 'Notes' }));
    expect(s.ops.filter((o) => o.op === 'circle')).toHaveLength(3);
    expect(texts(s.ops)[0]).toMatchObject({ text: 'Notes', align: 'center', x: 400 });
    expect(s.height).toBe(532);
  });

  it('gives a Windows window minimise, maximise and close glyphs on the right and the title on the left', () => {
    const s = mockupScene({ width: 800, height: 500 }, opts({ kind: 'windows', text: 'Report.docx' }));
    const paths = s.ops.filter((o) => o.op === 'path');
    // Close is two strokes, maximise one closed square, minimise one line.
    expect(paths).toHaveLength(4);
    expect(paths.every((p) => p.op === 'path' && p.points.every(([x]) => x > 800 - 138))).toBe(true);
    expect(texts(s.ops)[0]).toMatchObject({ text: 'Report.docx', align: 'left', x: 12 });
  });
});

describe('devices', () => {
  it('sets a laptop screen inside a bezel above a wider base', () => {
    const s = mockupScene({ width: 1000, height: 625 }, opts({ kind: 'laptop' }));
    const img = images(s.ops)[0]!;
    expect([img.w, img.h]).toEqual([1000, 625]);
    expect(Number.isInteger(img.x) && Number.isInteger(img.y)).toBe(true);
    expect(s.width).toBeGreaterThan(1050);
    expect(s.height).toBeGreaterThan(625 + img.y);
  });

  it('rounds a portrait phone screen and puts an island at the top centre', () => {
    const s = mockupScene({ width: 390, height: 844 }, opts({ kind: 'phone', cutout: 'island' }));
    const img = images(s.ops)[0]!;
    expect(img.r).toBeGreaterThan(0);
    const island = s.ops.at(-1)!;
    expect(island.op).toBe('rect');
    if (island.op !== 'rect') return;
    expect(island.w).toBeGreaterThan(island.h);
    expect(Math.abs(island.x + island.w / 2 - (img.x + img.w / 2))).toBeLessThanOrEqual(1);
    expect(island.y).toBeLessThan(img.y + 60);
  });

  it('turns the cut-out to the side for a landscape screenshot', () => {
    const s = mockupScene({ width: 844, height: 390 }, opts({ kind: 'phone', cutout: 'notch' }));
    const img = images(s.ops)[0]!;
    const notch = s.ops.at(-1)!;
    if (notch.op !== 'rect') throw new Error('no notch');
    expect(notch.h).toBeGreaterThan(notch.w);
    expect(notch.x).toBe(img.x);
  });

  it('draws no cut-out when asked for none', () => {
    const s = mockupScene({ width: 390, height: 844 }, opts({ kind: 'phone', cutout: 'none' }));
    expect(s.ops.at(-1)!.op).toBe('image');
  });
});

describe('background and shadow', () => {
  it('pads the frame and fills the ground when a colour is chosen', () => {
    const s = mockupScene({ width: 64, height: 48 }, opts({ kind: 'browser', background: '#123456' }));
    expect([s.width, s.height]).toEqual([96, 124]);
    expect(s.ops[0]).toMatchObject({ op: 'rect', x: 0, y: 0, w: 96, h: 124, fill: '#123456' });
    expect(images(s.ops)[0]).toMatchObject({ x: 16, y: 60 });
  });

  it('pads for a shadow on a transparent ground too, and puts the shadow on the frame', () => {
    const s = mockupScene({ width: 1000, height: 600 }, opts({ kind: 'macos', shadow: true }));
    expect(s.width).toBe(1000 + 2 * 60);
    expect(s.ops[0]).toMatchObject({ op: 'rect', shadow: expect.objectContaining({ blur: 36 }) });
  });
});

describe('mockupName', () => {
  it('names the download after the picture and the frame', () => {
    expect(mockupName('shot.final.jpg', 'phone')).toBe('shot.final-phone-mockup.png');
    expect(mockupName('', 'browser')).toBe('screenshot-browser-mockup.png');
    expect(mockupName('app.png', 'macos')).toBe('app-mac-window.png');
  });
});
