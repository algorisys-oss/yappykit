import { describe, expect, it } from 'vitest';
import { paintScene, renderScenes, type Ctx2D, type Surface } from './paint';
import type { Scene } from './layout';
// jsdom's Blob has no arrayBuffer(); the browser's and Node's do.
import { Blob as NodeBlob } from 'node:buffer';

/** A context that writes down what it was asked to do. */
function recorder(log: string[]): Ctx2D<string> {
  const ctx = {
    fillStyle: '' as unknown,
    strokeStyle: '' as unknown,
    lineWidth: 1,
    font: '',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    imageSmoothingEnabled: false,
    imageSmoothingQuality: 'low',
    save: () => log.push('save'),
    restore: () => log.push('restore'),
    setTransform: (...a: number[]) => log.push(`transform ${a.join(',')}`),
    clearRect: () => log.push('clear'),
    fillRect: (x: number, y: number, w: number, h: number) => log.push(`fillRect ${String(ctx.fillStyle)} ${x},${y},${w},${h}`),
    beginPath: () => log.push('beginPath'),
    arc: (x: number, y: number, r: number) => log.push(`arc ${x},${y},${r}`),
    closePath: () => {},
    clip: () => log.push('clip'),
    stroke: () => log.push(`stroke ${String(ctx.strokeStyle)} ${ctx.lineWidth}`),
    fillText: (t: string, x: number, y: number) => log.push(`text ${t} ${x},${y} ${ctx.font} ${ctx.textAlign} ${ctx.textBaseline} ${String(ctx.fillStyle)}`),
    drawImage: (img: string, ...n: number[]) => log.push(`draw ${img} ${n.map((v) => Math.round(v)).join(',')}`),
    createLinearGradient: (...a: number[]) => {
      log.push(`gradient ${a.join(',')}`);
      return { addColorStop: (o: number, c: string) => log.push(`stop ${o} ${c}`) };
    },
  };
  return ctx as unknown as Ctx2D<string>;
}

const scene: Scene = {
  width: 100,
  height: 50,
  truncated: false,
  ops: [
    { op: 'fill', color: '#111' },
    { op: 'shade', alpha: 0.5 },
    { op: 'image', image: 0, src: { x: 1, y: 2, w: 3, h: 4 }, dest: { x: 5, y: 6, w: 7, h: 8 } },
    { op: 'text', text: 'Hi', x: 50, y: 10, size: 20, font: '700 20px serif', color: '#fff', align: 'center' },
    { op: 'ring', cx: 50, cy: 25, r: 20, width: 4, color: '#f00' },
  ],
};

describe('paintScene', () => {
  it('draws each operation in order, at the scale asked', () => {
    const log: string[] = [];
    paintScene(recorder(log), scene, ['photo'], 0.5, () => { throw new Error('no blur here'); });
    expect(log).toContain('transform 0.5,0,0,0.5,0,0');
    expect(log).toContain('fillRect #111 0,0,100,50');
    expect(log).toContain('fillRect rgba(0,0,0,0.5) 0,0,100,50');
    expect(log).toContain('draw photo 1,2,3,4,5,6,7,8');
    expect(log).toContain('text Hi 50,10 700 20px serif center top #fff');
    expect(log).toContain('arc 50,25,20');
    expect(log).toContain('stroke #f00 4');
    expect(log.indexOf('fillRect #111 0,0,100,50')).toBeLessThan(log.indexOf('draw photo 1,2,3,4,5,6,7,8'));
  });

  it('clips to a circle when the scene is round', () => {
    const log: string[] = [];
    paintScene(recorder(log), { ...scene, circle: true }, ['photo'], 1, () => { throw new Error('unused'); });
    expect(log.slice(0, 8)).toContain('clip');
    expect(log).toContain('arc 50,25,25');
  });

  it('blurs by shrinking through small canvases, never touching the photo itself', () => {
    const log: string[] = [];
    const made: string[] = [];
    paintScene(
      recorder(log),
      { ...scene, ops: [{ op: 'image', image: 0, dest: { x: 0, y: 0, w: 100, h: 50 }, blur: true }] },
      ['photo'],
      1,
      (w, h) => {
        const name = `scratch${made.length}`;
        made.push(`${name} ${w}x${h}`);
        return { canvas: name, ctx: recorder([]) };
      },
    );
    expect(made.length).toBe(2);
    expect(log.some((l) => l.startsWith('draw scratch1 0,0,100,50'))).toBe(true);
  });
});

describe('renderScenes', () => {
  /** A surface whose JPEG size grows with quality: 1000 bytes at 1. */
  const surface = (): Surface<string> => ({
    ctx: recorder([]),
    toBlob: async (type, q) => new NodeBlob([new Uint8Array(type === 'image/png' ? 500 : Math.round((q ?? 0.92) * 1000))], { type }) as unknown as Blob,
    release: () => {},
  });

  it('saves a PNG as it is', async () => {
    const r = await renderScenes({ images: [], jobs: [{ scene, type: 'image/png' }] }, surface, () => { throw new Error(); });
    expect(r.results[0]!.blob.type).toBe('image/png');
    expect(r.results[0]!.fits).toBe(true);
  });

  it('lowers JPEG quality until the file is under the platform limit', async () => {
    const r = await renderScenes({ images: [], jobs: [{ scene, type: 'image/jpeg', maxBytes: 700 }] }, surface, () => { throw new Error(); });
    expect(r.results[0]!.blob.size).toBeLessThanOrEqual(700);
    expect(r.results[0]!.blob.size).toBeGreaterThan(600);
    expect(r.results[0]!.fits).toBe(true);
  });

  it('says so when even the lowest quality is too big', async () => {
    const r = await renderScenes({ images: [], jobs: [{ scene, type: 'image/jpeg', maxBytes: 100 }] }, surface, () => { throw new Error(); });
    expect(r.results[0]!.fits).toBe(false);
  });

  it('refuses a picture larger than a browser can draw', async () => {
    await expect(
      renderScenes({ images: [], jobs: [{ scene: { ...scene, width: 40000 }, type: 'image/png' }] }, surface, () => { throw new Error(); }),
    ).rejects.toThrow(/larger than a browser/);
  });
});
