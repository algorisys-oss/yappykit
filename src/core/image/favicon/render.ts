/**
 * Drawing one square picture at many icon sizes. Shared by the favicon, text
 * favicon and app icon tools, in their worker and, where a browser has no
 * OffscreenCanvas, on the page.
 *
 * A canvas shrinking a large picture straight to 16 pixels samples too few
 * source pixels and leaves it speckled, so the source is halved in steps
 * first, as image-to-ico does, and only the last draw lands on the exact size.
 */
import { squareSource, type SquareMode } from '../ico/ico';

export interface IconJob {
  path: string;
  size: number;
  /** The share of the side the picture spans, centred: 1 is edge to edge. */
  art: number;
  /** A colour painted under the picture, or null to keep transparency. */
  background: string | null;
}

export interface RenderRequest {
  bitmap: ImageBitmap;
  mode: SquareMode;
  jobs: IconJob[];
}

export interface RenderedIcon {
  path: string;
  size: number;
  bytes: Uint8Array;
}

/** Source rectangle and destination rectangle, in pixels, for one icon. */
export function placement(size: number, art: number, w: number, h: number, mode: SquareMode) {
  const s = squareSource(w, h, mode);
  const box = size * art;
  const off = (size - box) / 2;
  return { sx: s.sx, sy: s.sy, sw: s.sw, sh: s.sh, dx: off + s.dx * box, dy: off + s.dy * box, dw: s.dw * box, dh: s.dh * box };
}

/** The long sides of the halving steps between a source and a target. */
export function halfSteps(from: number, to: number): number[] {
  const out: number[] = [];
  let cur = from;
  while (cur > to * 2) {
    cur = Math.max(1, Math.round(cur / 2));
    out.push(cur);
  }
  return out;
}

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;
type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

function context(c: AnyCanvas): Ctx2D {
  const ctx = c.getContext('2d') as Ctx2D | null;
  if (!ctx) throw new Error('This browser could not make a drawing surface.');
  ctx.imageSmoothingQuality = 'high';
  return ctx;
}

/** Paint one icon onto a fresh canvas from `make`. */
export function drawIcon(bitmap: ImageBitmap, mode: SquareMode, job: IconJob, make: (w: number, h: number) => AnyCanvas): AnyCanvas {
  const p = placement(job.size, job.art, bitmap.width, bitmap.height, mode);
  let src: CanvasImageSource = bitmap;
  let { sx, sy, sw, sh } = p;
  const scale = Math.max(p.dw / sw, p.dh / sh);
  const steps = halfSteps(Math.max(sw, sh), Math.max(sw, sh) * scale).length;
  for (let i = 0; i < steps; i++) {
    const step = make(Math.max(1, Math.round(sw / 2)), Math.max(1, Math.round(sh / 2)));
    context(step).drawImage(src, sx, sy, sw, sh, 0, 0, step.width, step.height);
    src = step;
    sx = 0;
    sy = 0;
    sw = step.width;
    sh = step.height;
  }
  const out = make(job.size, job.size);
  const ctx = context(out);
  if (job.background) {
    ctx.fillStyle = job.background;
    ctx.fillRect(0, 0, job.size, job.size);
  }
  ctx.drawImage(src, sx, sy, sw, sh, p.dx, p.dy, p.dw, p.dh);
  return out;
}

async function pngBytes(c: AnyCanvas): Promise<Uint8Array> {
  const blob =
    'convertToBlob' in c
      ? await c.convertToBlob({ type: 'image/png' })
      : await new Promise<Blob | null>((resolve) => c.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('This browser could not encode the icon.');
  return new Uint8Array(await blob.arrayBuffer());
}

/** Every job as PNG bytes. `make` is OffscreenCanvas in the worker, a DOM canvas on the page. */
export async function renderIcons(r: RenderRequest, make: (w: number, h: number) => AnyCanvas): Promise<RenderedIcon[]> {
  const out: RenderedIcon[] = [];
  for (const job of r.jobs) out.push({ path: job.path, size: job.size, bytes: await pngBytes(drawIcon(r.bitmap, r.mode, job, make)) });
  return out;
}

/** A DOM canvas, for the page fallback. */
export function domCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
