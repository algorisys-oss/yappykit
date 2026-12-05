/**
 * Paints a scene (./layout) onto any 2D context: the page's preview canvas at
 * a fraction of full size, or an OffscreenCanvas in ./render.worker.ts at full
 * size. The context is typed to the calls used, so a test can record them.
 */
import { targetSize } from '@core/target-size';
import { checkOutput } from '@core/image/geometry/plan';
import type { Scene } from './layout';

export interface Ctx2D<I> {
  fillStyle: unknown;
  strokeStyle: unknown;
  lineWidth: number;
  font: string;
  textAlign: string;
  textBaseline: string;
  imageSmoothingEnabled: boolean;
  imageSmoothingQuality: string;
  save(): void;
  restore(): void;
  setTransform(a: number, b: number, c: number, d: number, e: number, f: number): void;
  clearRect(x: number, y: number, w: number, h: number): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  beginPath(): void;
  arc(x: number, y: number, r: number, start: number, end: number): void;
  closePath(): void;
  clip(): void;
  stroke(): void;
  fillText(text: string, x: number, y: number): void;
  drawImage(image: I, ...args: number[]): void;
  createLinearGradient(x0: number, y0: number, x1: number, y1: number): { addColorStop(offset: number, color: string): void };
}

/** A small canvas for the blur, made by whoever owns the real one (page or worker). */
export type Scratch<I> = (w: number, h: number) => { canvas: I; ctx: Ctx2D<I> };

/**
 * How far the blurred backdrop is shrunk. `ctx.filter = 'blur()'` would be
 * simpler, but Safari's canvas ignores it, so the blur is made the way every
 * browser can: shrink hard, then enlarge in two smooth steps.
 */
const BLUR_SHRINK = 40;
const BLUR_STEP = 5;

function drawBlurred<I>(ctx: Ctx2D<I>, image: I, op: { src?: { x: number; y: number; w: number; h: number }; dest: { x: number; y: number; w: number; h: number } }, scale: number, scratch: Scratch<I>) {
  const tw = Math.max(2, Math.round((op.dest.w * scale) / BLUR_SHRINK));
  const th = Math.max(2, Math.round((op.dest.h * scale) / BLUR_SHRINK));
  const tiny = scratch(tw, th);
  tiny.ctx.imageSmoothingEnabled = true;
  tiny.ctx.imageSmoothingQuality = 'high';
  if (op.src) tiny.ctx.drawImage(image, op.src.x, op.src.y, op.src.w, op.src.h, 0, 0, tw, th);
  else tiny.ctx.drawImage(image, 0, 0, tw, th);
  const mid = scratch(tw * BLUR_STEP, th * BLUR_STEP);
  mid.ctx.imageSmoothingEnabled = true;
  mid.ctx.imageSmoothingQuality = 'high';
  mid.ctx.drawImage(tiny.canvas, 0, 0, tw * BLUR_STEP, th * BLUR_STEP);
  ctx.drawImage(mid.canvas, op.dest.x, op.dest.y, op.dest.w, op.dest.h);
}

export function paintScene<I>(ctx: Ctx2D<I>, scene: Scene, images: readonly I[], scale: number, scratch: Scratch<I>): void {
  const { width: w, height: h } = scene;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w * scale, h * scale);
  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  if (scene.circle) {
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
  }
  for (const op of scene.ops) {
    switch (op.op) {
      case 'fill':
        ctx.fillStyle = op.color;
        ctx.fillRect(0, 0, w, h);
        break;
      case 'gradient': {
        const g = ctx.createLinearGradient(op.x0, op.y0, op.x1, op.y1);
        g.addColorStop(0, op.from);
        g.addColorStop(1, op.to);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        break;
      }
      case 'shade':
        ctx.fillStyle = `rgba(0,0,0,${op.alpha})`;
        ctx.fillRect(0, 0, w, h);
        break;
      case 'image': {
        const image = images[op.image]!;
        if (op.blur) drawBlurred(ctx, image, op, scale, scratch);
        else if (op.src) ctx.drawImage(image, op.src.x, op.src.y, op.src.w, op.src.h, op.dest.x, op.dest.y, op.dest.w, op.dest.h);
        else ctx.drawImage(image, op.dest.x, op.dest.y, op.dest.w, op.dest.h);
        break;
      }
      case 'text':
        ctx.font = op.font;
        ctx.fillStyle = op.color;
        ctx.textAlign = op.align;
        ctx.textBaseline = 'top';
        ctx.fillText(op.text, op.x, op.y);
        break;
      case 'ring':
        ctx.beginPath();
        ctx.arc(op.cx, op.cy, op.r, 0, Math.PI * 2);
        ctx.closePath();
        ctx.strokeStyle = op.color;
        ctx.lineWidth = op.width;
        ctx.stroke();
        break;
    }
  }
  ctx.restore();
}

export interface RenderJob {
  scene: Scene;
  type: 'image/png' | 'image/jpeg';
  /** The platform's file limit; a JPEG is made to fit under it. */
  maxBytes?: number;
}

export interface RenderRequest<I = ImageBitmap> {
  images: I[];
  jobs: RenderJob[];
}

export interface Rendered {
  blob: Blob;
  /** False when even the lowest quality tried is over maxBytes. */
  fits: boolean;
}

export interface RenderResult {
  results: Rendered[];
}

export interface Surface<I> {
  ctx: Ctx2D<I>;
  toBlob(type: string, quality?: number): Promise<Blob>;
  release(): void;
}

const JPEG_QUALITY = { min: 0.5, max: 0.92 };

/** Paint and encode each job at full size, one canvas at a time so memory stays at one picture. */
export async function renderScenes<I>(
  req: RenderRequest<I>,
  surface: (w: number, h: number) => Surface<I>,
  scratch: Scratch<I>,
): Promise<RenderResult> {
  for (const j of req.jobs) {
    const tooBig = checkOutput(j.scene.width, j.scene.height);
    if (tooBig) throw new Error(tooBig);
  }
  const results: Rendered[] = [];
  for (const job of req.jobs) {
    const s = surface(job.scene.width, job.scene.height);
    try {
      paintScene(s.ctx, job.scene, req.images, 1, scratch);
      if (job.type === 'image/png') {
        const blob = await s.toBlob('image/png');
        results.push({ blob, fits: job.maxBytes === undefined || blob.size <= job.maxBytes });
      } else if (job.maxBytes === undefined) {
        results.push({ blob: await s.toBlob('image/jpeg', JPEG_QUALITY.max), fits: true });
      } else {
        const best = await targetSize({
          encode: async (p) => new Uint8Array(await (await s.toBlob('image/jpeg', p.quality)).arrayBuffer()),
          budgetBytes: job.maxBytes,
          searchSpace: { quality: JPEG_QUALITY },
          strategy: 'binary',
          maxIterations: 8,
        });
        results.push({ blob: new Blob([best.output as BlobPart], { type: 'image/jpeg' }), fits: best.withinBudget });
      }
    } finally {
      s.release();
    }
  }
  return { results };
}
