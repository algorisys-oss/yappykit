import { checkOutput, IDENTITY, type CanvasPlan } from './plan';

/**
 * Draws a plan (./plan) onto any 2D context: an OffscreenCanvas in the worker
 * (./paint.worker.ts), or a page canvas where the browser has none. The
 * context is typed to just the calls used, so a test can record them.
 */

export interface Painter<I> {
  fillStyle: unknown;
  imageSmoothingEnabled: boolean;
  imageSmoothingQuality: string;
  save(): void;
  restore(): void;
  beginPath(): void;
  moveTo(x: number, y: number): void;
  arcTo(x1: number, y1: number, x2: number, y2: number, r: number): void;
  arc(x: number, y: number, r: number, start: number, end: number): void;
  closePath(): void;
  clip(): void;
  clearRect(x: number, y: number, w: number, h: number): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  setTransform(a: number, b: number, c: number, d: number, e: number, f: number): void;
  drawImage(image: I, ...args: number[]): void;
}

export function paintPlan<I>(ctx: Painter<I>, sources: readonly I[], plan: CanvasPlan): void {
  const { width: w, height: h } = plan;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, w, h);
  if (plan.clip?.kind === 'circle') {
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
  } else if (plan.clip?.kind === 'round' && plan.clip.radius > 0) {
    // arcTo rather than roundRect, which older Safari lacks on both canvases.
    const r = plan.clip.radius;
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.arcTo(w, 0, w, h, r);
    ctx.arcTo(w, h, 0, h, r);
    ctx.arcTo(0, h, 0, 0, r);
    ctx.arcTo(0, 0, w, 0, r);
    ctx.closePath();
    ctx.clip();
  }
  if (plan.background) {
    ctx.fillStyle = plan.background;
    ctx.fillRect(0, 0, w, h);
  }
  for (const layer of plan.layers) {
    const image = sources[layer.image]!;
    const d = layer.dest;
    ctx.save();
    ctx.setTransform(...(layer.matrix ?? IDENTITY));
    if (layer.src) ctx.drawImage(image, layer.src.x, layer.src.y, layer.src.w, layer.src.h, d.x, d.y, d.w, d.h);
    else ctx.drawImage(image, d.x, d.y, d.w, d.h);
    ctx.restore();
  }
}

export interface Surface<I> {
  ctx: Painter<I>;
  toBlob(type: string, quality?: number): Promise<Blob>;
}

export interface RenderRequest<I = ImageBitmap> {
  bitmaps: I[];
  plans: CanvasPlan[];
  type: string;
  quality?: number;
}

export interface RenderResult {
  blobs: Blob[];
}

export async function render<I>(req: RenderRequest<I>, surface: (w: number, h: number) => Surface<I>): Promise<RenderResult> {
  for (const p of req.plans) {
    const tooBig = checkOutput(p.width, p.height);
    if (tooBig) throw new Error(tooBig);
  }
  const blobs: Blob[] = [];
  for (const plan of req.plans) {
    const s = surface(plan.width, plan.height);
    paintPlan(s.ctx, req.bitmaps, plan);
    blobs.push(await s.toBlob(req.type, req.quality));
  }
  return { blobs };
}
