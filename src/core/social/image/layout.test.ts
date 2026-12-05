import { describe, expect, it } from 'vitest';
import {
  blockHeight, buildScene, clampFocus, containDest, coverSource, fitBlock, gradientLine, sizeLimits,
  type Design, type Measure, type TextOp,
} from './layout';
import { formatById, keepInside } from './sizes';

/** Every character half as wide as the font size: easy to reason about exactly. */
const half: Measure = (text, size) => text.length * size * 0.5;
const measures = { title: half, subtitle: half };

function fitsIn(fit: ReturnType<typeof fitBlock>, box: { w: number; h: number }) {
  for (const l of fit.title.lines) expect(half(l, fit.title.size)).toBeLessThanOrEqual(box.w + 1e-9);
  for (const l of fit.subtitle.lines) expect(half(l, fit.subtitle.size)).toBeLessThanOrEqual(box.w + 1e-9);
  expect(fit.height).toBeLessThanOrEqual(box.h + 1e-9);
}

describe('fitBlock', () => {
  it('keeps a short title on one line at the largest size', () => {
    const fit = fitBlock('Hello', '', { w: 1000, h: 400 }, measures, { max: 100, min: 20 });
    expect(fit.title).toEqual({ lines: ['Hello'], size: 100 });
    expect(fit.subtitle.lines).toEqual([]);
    expect(fit.truncated).toBe(false);
  });

  it('wraps and shrinks a long title until it fits both ways', () => {
    const box = { w: 600, h: 300 };
    const fit = fitBlock('The quick brown fox jumps over the lazy dog again and again', '', box, measures, { max: 120, min: 12 });
    expect(fit.title.size).toBeLessThan(120);
    expect(fit.title.lines.length).toBeGreaterThan(1);
    expect(fit.truncated).toBe(false);
    fitsIn(fit, box);
    expect(fit.title.lines.join(' ')).toBe('The quick brown fox jumps over the lazy dog again and again');
  });

  it('sizes the subtitle from the title', () => {
    const fit = fitBlock('Big news', 'Read all about it', { w: 2000, h: 1000 }, measures, { max: 100, min: 10 });
    expect(fit.title.size).toBe(100);
    expect(fit.subtitle.size).toBe(45);
    expect(fit.height).toBe(blockHeight(fit.title, fit.subtitle));
  });

  it('never overflows, whatever the text and the box', () => {
    const words = ['a', 'launch', 'supercalifragilistic', 'is', 'today', 'and', 'everyone', 'X'];
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 300; i++) {
      const n = Math.floor(rnd() * 40);
      const text = Array.from({ length: n }, () => words[Math.floor(rnd() * words.length)]).join(' ');
      const sub = rnd() < 0.5 ? text.slice(0, Math.floor(rnd() * text.length)) : '';
      const box = { w: 40 + Math.floor(rnd() * 1500), h: 20 + Math.floor(rnd() * 900) };
      const fit = fitBlock(text, sub, box, measures, { max: 150, min: 12 });
      fitsIn(fit, box);
    }
  });

  it('cuts text that cannot fit even at the smallest size, and says so', () => {
    const box = { w: 200, h: 60 };
    const fit = fitBlock('word '.repeat(200).trim(), '', box, measures, { max: 40, min: 20 });
    expect(fit.truncated).toBe(true);
    expect(fit.title.size).toBe(20);
    expect(fit.title.lines.at(-1)!.endsWith('…')).toBe(true);
    fitsIn(fit, box);
  });

  it('breaks one word that is wider than the box at the smallest size', () => {
    const box = { w: 100, h: 500 };
    const fit = fitBlock('abcdefghijklmnopqrstuvwxyz', '', box, measures, { max: 40, min: 20 });
    expect(fit.title.size).toBe(20);
    expect(fit.title.lines.join('')).toBe('abcdefghijklmnopqrstuvwxyz');
    expect(fit.truncated).toBe(false);
    fitsIn(fit, box);
  });

  it('keeps line breaks the visitor typed', () => {
    const fit = fitBlock('One\nTwo', '', { w: 2000, h: 2000 }, measures, { max: 50, min: 10 });
    expect(fit.title.lines).toEqual(['One', 'Two']);
  });

  it('is empty for no text', () => {
    const fit = fitBlock('  ', '', { w: 100, h: 100 }, measures, { max: 50, min: 10 });
    expect(fit.title.lines).toEqual([]);
    expect(fit.height).toBe(0);
  });
});

describe('photo placement', () => {
  it('crops a wide photo around the focus point', () => {
    expect(coverSource(2000, 1000, 1000, 1000, { x: 0.5, y: 0.5 })).toEqual({ x: 500, y: 0, w: 1000, h: 1000 });
    expect(coverSource(2000, 1000, 1000, 1000, { x: 0, y: 0.5 })).toEqual({ x: 0, y: 0, w: 1000, h: 1000 });
    expect(coverSource(2000, 1000, 1000, 1000, { x: 1, y: 0.5 })).toEqual({ x: 1000, y: 0, w: 1000, h: 1000 });
  });

  it('crops a tall photo to a wide frame', () => {
    expect(coverSource(1000, 2000, 1200, 600, { x: 0.5, y: 0.25 })).toEqual({ x: 0, y: 250, w: 1000, h: 500 });
  });

  it('moves the focus to where the crop really is', () => {
    expect(clampFocus(2000, 1000, 1000, 1000, { x: 0, y: 0 })).toEqual({ x: 0.25, y: 0.5 });
  });

  it('fits a whole photo in the middle', () => {
    expect(containDest(2000, 1000, 1000, 1000)).toEqual({ x: 0, y: 250, w: 1000, h: 500 });
  });
});

describe('gradientLine', () => {
  it('runs left to right at 90 degrees, as in CSS', () => {
    const g = gradientLine(100, 50, 90);
    expect(g.x0).toBeCloseTo(0);
    expect(g.y0).toBeCloseTo(25);
    expect(g.x1).toBeCloseTo(100);
    expect(g.y1).toBeCloseTo(25);
  });

  it('runs top to bottom at 180 degrees', () => {
    const g = gradientLine(100, 50, 180);
    expect(g.y0).toBeCloseTo(0);
    expect(g.y1).toBeCloseTo(50);
  });
});

describe('buildScene', () => {
  const base = (over: Partial<Design> = {}): Design => ({
    width: 1200,
    height: 630,
    keep: keepInside(formatById('og')),
    background: { kind: 'solid', color: '#123456' },
    dim: 0,
    title: 'Launch day',
    subtitle: 'Everything new in version 2',
    ink: '#ffffff',
    font: 'sans',
    align: 'left',
    valign: 'middle',
    logo: null,
    ...over,
  });
  const texts = (ops: ReturnType<typeof buildScene>['ops']) => ops.filter((o): o is TextOp => o.op === 'text');

  it('fills the background first, then the text', () => {
    const scene = buildScene(base(), measures);
    expect(scene.ops[0]).toEqual({ op: 'fill', color: '#123456' });
    expect(texts(scene.ops).map((t) => t.text)).toEqual(['Launch day', 'Everything new in version 2']);
  });

  it('places text by the alignment chosen', () => {
    const left = texts(buildScene(base({ align: 'left' }), measures).ops)[0]!;
    const centre = texts(buildScene(base({ align: 'center' }), measures).ops)[0]!;
    const right = texts(buildScene(base({ align: 'right' }), measures).ops)[0]!;
    expect(left.align).toBe('left');
    expect(centre.x).toBe(600);
    expect(right.x).toBeGreaterThan(1100);
    expect(right.x).toBeLessThan(1200);
  });

  it('keeps the YouTube banner text inside the area every device shows', () => {
    const f = formatById('youtube-banner');
    const keep = keepInside(f);
    const scene = buildScene(base({ width: f.width, height: f.height, keep, align: 'center', title: 'A channel about very long titles that wrap' }), measures);
    for (const t of texts(scene.ops)) {
      expect(t.y).toBeGreaterThanOrEqual(keep.y);
      expect(t.y + t.size * 1.3).toBeLessThanOrEqual(keep.y + keep.h);
      expect(t.x - half(t.text, t.size) / 2).toBeGreaterThanOrEqual(keep.x);
      expect(t.x + half(t.text, t.size) / 2).toBeLessThanOrEqual(keep.x + keep.w);
    }
  });

  it('draws a photo cropped to fill, darkened when asked', () => {
    const scene = buildScene(
      base({ background: { kind: 'photo', image: 0, iw: 2400, ih: 1260, fit: 'cover', focus: { x: 0.5, y: 0.5 }, behind: 'blur', color: '#000' }, dim: 0.4 }),
      measures,
    );
    expect(scene.ops[0]).toEqual({ op: 'image', image: 0, src: { x: 0, y: 0, w: 2400, h: 1260 }, dest: { x: 0, y: 0, w: 1200, h: 630 } });
    expect(scene.ops[1]).toEqual({ op: 'shade', alpha: 0.4 });
  });

  it('puts a whole photo on a blurred copy of itself', () => {
    const scene = buildScene(
      base({ background: { kind: 'photo', image: 0, iw: 100, ih: 100, fit: 'contain', focus: { x: 0.5, y: 0.5 }, behind: 'blur', color: '#000' } }),
      measures,
    );
    expect(scene.ops[0]).toMatchObject({ op: 'image', blur: true });
    expect(scene.ops[1]).toEqual({ op: 'image', image: 0, dest: { x: 285, y: 0, w: 630, h: 630 } });
  });

  it('puts the logo above the title, inside the text area', () => {
    const scene = buildScene(base({ logo: { image: 1, iw: 200, ih: 100 } }), measures);
    const logo = scene.ops.find((o) => o.op === 'image' && o.image === 1);
    const title = texts(scene.ops)[0]!;
    expect(logo).toBeDefined();
    if (logo?.op !== 'image') return;
    expect(logo.dest.w / logo.dest.h).toBeCloseTo(2);
    expect(logo.dest.y + logo.dest.h).toBeLessThanOrEqual(title.y);
  });

  it('reports text it had to cut', () => {
    const scene = buildScene(base({ title: 'word '.repeat(400) }), measures);
    expect(scene.truncated).toBe(true);
  });
});

describe('sizeLimits', () => {
  it('scales with the text area and has a legible floor', () => {
    const l = sizeLimits({ w: 1100, h: 530 });
    expect(l.max).toBeGreaterThan(l.min);
    expect(l.min).toBeGreaterThanOrEqual(12);
  });
});
