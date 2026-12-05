import { describe, expect, it } from 'vitest';
import { fitText, paintScene, radii, render, type ScenePainter, type Scene } from './draw';

function fake() {
  const calls: string[] = [];
  const ctx = {
    fillStyle: '' as unknown,
    strokeStyle: '' as unknown,
    lineWidth: 1,
    font: '',
    textAlign: 'left' as CanvasTextAlign,
    textBaseline: 'alphabetic' as CanvasTextBaseline,
    lineJoin: 'miter' as CanvasLineJoin,
    lineCap: 'butt' as CanvasLineCap,
    globalAlpha: 1,
    shadowColor: '',
    shadowBlur: 0,
    shadowOffsetY: 0,
    imageSmoothingEnabled: false,
    imageSmoothingQuality: 'low' as ImageSmoothingQuality,
    save: () => calls.push('save'),
    restore: () => calls.push('restore'),
    beginPath: () => calls.push('beginPath'),
    moveTo: (x: number, y: number) => calls.push(`moveTo ${x},${y}`),
    lineTo: (x: number, y: number) => calls.push(`lineTo ${x},${y}`),
    arcTo: (...a: number[]) => calls.push(`arcTo ${a.join(',')}`),
    arc: (...a: number[]) => calls.push(`arc ${a.slice(0, 3).join(',')}`),
    closePath: () => calls.push('closePath'),
    clip: () => calls.push('clip'),
    fill: () => calls.push(`fill ${ctx.fillStyle}`),
    stroke: () => calls.push(`stroke ${ctx.strokeStyle} ${ctx.lineWidth}`),
    clearRect: (...a: number[]) => calls.push(`clearRect ${a.join(',')}`),
    setTransform: (...a: number[]) => calls.push(`setTransform ${a.join(',')}`),
    drawImage: (img: string, ...a: number[]) => calls.push(`drawImage ${img} ${a.join(',')}`),
    fillText: (t: string, x: number, y: number) => calls.push(`fillText ${t} ${x},${y} ${ctx.font}`),
    strokeText: (t: string, x: number, y: number) => calls.push(`strokeText ${t} ${x},${y} ${ctx.lineWidth}`),
    // Every character is 10 wide, so widths are exact.
    measureText: (t: string) => ({ width: t.length * 10 }) as TextMetrics,
  } satisfies ScenePainter<string>;
  return { ctx, calls };
}

describe('radii', () => {
  it('spreads one number to four corners and clamps to half the short side', () => {
    expect(radii(4, 100, 100)).toEqual([4, 4, 4, 4]);
    expect(radii([0, 0, 30, 30], 40, 20)).toEqual([0, 0, 10, 10]);
  });
});

describe('fitText', () => {
  const m = (t: string) => t.length * 10;
  it('keeps text that fits', () => expect(fitText('abc', 30, m)).toBe('abc'));
  it('cuts long text and ends it with an ellipsis that still fits', () => {
    expect(fitText('abcdefgh', 50, m)).toBe('abcd…');
  });
  it('gives up entirely when not even one letter and the ellipsis fit', () => expect(fitText('abc', 15, m)).toBe(''));
});

describe('paintScene', () => {
  it('clears, scales and draws a square image at its exact place', () => {
    const { ctx, calls } = fake();
    paintScene(ctx, ['A'], { width: 20, height: 10, ops: [{ op: 'image', image: 0, x: 2, y: 3, w: 16, h: 6 }] }, 0.5);
    expect(calls.slice(0, 3)).toEqual(['setTransform 1,0,0,1,0,0', 'clearRect 0,0,10,5', 'setTransform 0.5,0,0,0.5,0,0']);
    expect(calls).toContain('drawImage A 2,3,16,6');
    expect(calls).not.toContain('clip');
  });

  it('clips a rounded image to its corners', () => {
    const { ctx, calls } = fake();
    paintScene(ctx, ['A'], { width: 20, height: 20, ops: [{ op: 'image', image: 0, x: 0, y: 0, w: 20, h: 20, r: 4 }] });
    const clip = calls.indexOf('clip');
    expect(clip).toBeGreaterThan(-1);
    expect(clip).toBeLessThan(calls.indexOf('drawImage A 0,0,20,20'));
  });

  it('scales a shadow by hand, because shadows ignore the transform', () => {
    const { ctx } = fake();
    let seen = 0;
    ctx.fill = () => { seen = ctx.shadowBlur; return 0; };
    paintScene(ctx, [], { width: 10, height: 10, ops: [{ op: 'rect', x: 0, y: 0, w: 10, h: 10, fill: '#000', shadow: { colour: '#000', blur: 20, y: 4 } }] }, 0.5);
    expect(seen).toBe(10);
  });

  it('draws outlined text stroke first, then fill, and cuts it to its width', () => {
    const { ctx, calls } = fake();
    paintScene(ctx, [], {
      width: 100,
      height: 40,
      ops: [{ op: 'text', text: 'abcdefgh', x: 0, y: 0, size: 12, font: 'serif', colour: '#fff', maxWidth: 50, outline: { colour: '#000', width: 3 } }],
    });
    const stroke = calls.findIndex((c) => c.startsWith('strokeText abcd…'));
    const fill = calls.findIndex((c) => c.startsWith('fillText abcd…'));
    expect(stroke).toBeGreaterThan(-1);
    expect(fill).toBeGreaterThan(stroke);
    expect(calls[fill]).toContain('12px serif');
  });

  it('strokes a path of points', () => {
    const { ctx, calls } = fake();
    paintScene(ctx, [], { width: 10, height: 10, ops: [{ op: 'path', points: [[1, 1], [9, 9]], stroke: '#333', line: 2 }] });
    expect(calls).toEqual(expect.arrayContaining(['moveTo 1,1', 'lineTo 9,9', 'stroke #333 2']));
  });
});

describe('render', () => {
  it('refuses a scene larger than a browser can draw', async () => {
    const scene: Scene = { width: 20_000, height: 10, ops: [] };
    await expect(render({ bitmaps: [], scene }, () => { throw new Error('should not draw'); })).rejects.toThrow(/larger than a browser/);
  });
  it('paints at full size and encodes a PNG', async () => {
    const { ctx, calls } = fake();
    const blob = await render({ bitmaps: ['A'], scene: { width: 4, height: 4, ops: [] } }, (w, h) => {
      calls.push(`surface ${w}x${h}`);
      return { ctx, toBlob: async (type) => new Blob(['x'], { type }) };
    });
    expect(calls[0]).toBe('surface 4x4');
    expect(blob.type).toBe('image/png');
  });
});
