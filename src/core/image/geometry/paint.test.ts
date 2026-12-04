import { describe, expect, it } from 'vitest';
import { paintPlan, render, type Painter } from './paint';

function fake() {
  const calls: string[] = [];
  const ctx = {
    fillStyle: '',
    imageSmoothingEnabled: false,
    imageSmoothingQuality: 'low',
    save: () => calls.push('save'),
    restore: () => calls.push('restore'),
    beginPath: () => calls.push('beginPath'),
    moveTo: (x: number, y: number) => calls.push(`moveTo ${x},${y}`),
    arcTo: (...a: number[]) => calls.push(`arcTo ${a.join(',')}`),
    arc: (...a: number[]) => calls.push(`arc ${a.map((n) => Math.round(n * 100) / 100).join(',')}`),
    closePath: () => calls.push('closePath'),
    clip: () => calls.push('clip'),
    clearRect: (...a: number[]) => calls.push(`clearRect ${a.join(',')}`),
    fillRect: (...a: number[]) => calls.push(`fillRect ${a.join(',')} ${ctx.fillStyle}`),
    setTransform: (...a: number[]) => calls.push(`setTransform ${a.join(',')}`),
    drawImage: (img: string, ...a: number[]) => calls.push(`drawImage ${img} ${a.join(',')}`),
  } satisfies Painter<string>;
  return { ctx, calls };
}

describe('paintPlan', () => {
  it('fills, transforms and draws in order', () => {
    const { ctx, calls } = fake();
    paintPlan(ctx, ['A'], {
      width: 10,
      height: 8,
      background: '#fff',
      layers: [{ image: 0, dest: { x: 0, y: 0, w: 10, h: 8 }, matrix: [-1, 0, 0, 1, 10, 0] }],
    });
    expect(calls).toEqual([
      'clearRect 0,0,10,8',
      'fillRect 0,0,10,8 #fff',
      'save',
      'setTransform -1,0,0,1,10,0',
      'drawImage A 0,0,10,8',
      'restore',
    ]);
    expect(ctx.imageSmoothingQuality).toBe('high');
  });
  it('draws a source rectangle when the layer has one', () => {
    const { ctx, calls } = fake();
    paintPlan(ctx, ['A', 'B'], { width: 5, height: 5, layers: [{ image: 1, src: { x: 1, y: 2, w: 3, h: 4 }, dest: { x: 0, y: 0, w: 5, h: 5 } }] });
    expect(calls).toContain('drawImage B 1,2,3,4,0,0,5,5');
  });
  it('clips to a circle before drawing', () => {
    const { ctx, calls } = fake();
    paintPlan(ctx, ['A'], { width: 10, height: 10, clip: { kind: 'circle' }, layers: [{ image: 0, dest: { x: 0, y: 0, w: 10, h: 10 } }] });
    expect(calls.slice(0, 5)).toEqual(['clearRect 0,0,10,10', 'beginPath', 'arc 5,5,5,0,6.28', 'closePath', 'clip']);
  });
  it('clips to a rounded rectangle with four arcs', () => {
    const { ctx, calls } = fake();
    paintPlan(ctx, ['A'], { width: 10, height: 8, clip: { kind: 'round', radius: 2 }, layers: [] });
    expect(calls.filter((c) => c.startsWith('arcTo'))).toEqual([
      'arcTo 10,0,10,8,2',
      'arcTo 10,8,0,8,2',
      'arcTo 0,8,0,0,2',
      'arcTo 0,0,10,0,2',
    ]);
  });
});

describe('render', () => {
  it('paints and encodes one blob per plan, at each plan\'s size', async () => {
    const sizes: string[] = [];
    const out = await render(
      {
        bitmaps: ['A'],
        plans: [
          { width: 2, height: 1, layers: [] },
          { width: 3, height: 1, layers: [] },
        ],
        type: 'image/png',
      },
      (w, h) => {
        sizes.push(`${w}x${h}`);
        return { ctx: fake().ctx, toBlob: async (type) => new Blob([new Uint8Array(w)], { type }) };
      },
    );
    expect(sizes).toEqual(['2x1', '3x1']);
    expect(out.blobs.map((b) => b.size)).toEqual([2, 3]);
    expect(out.blobs[0]!.type).toBe('image/png');
  });
  it('refuses a plan too large to draw', async () => {
    await expect(
      render({ bitmaps: [], plans: [{ width: 20_000, height: 10, layers: [] }], type: 'image/png' }, () => {
        throw new Error('should not be called');
      }),
    ).rejects.toThrow(/20000 × 10/);
  });
});
