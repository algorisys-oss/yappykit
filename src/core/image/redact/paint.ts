/**
 * Painting redactions into an image's pixels.
 *
 * Three styles, and they are not equally safe. A solid box overwrites the
 * pixels with black, so nothing of what was there survives in the file. A
 * pixelated or blurred box keeps an average of what was there, and averages
 * leak: a pixelated number can be matched against pixelated renderings of
 * every candidate number, and published blurred text has been recovered that
 * way. The page makes solid the default and says this plainly.
 *
 * Regions are fractions of the image (see core/redact/regions), turned into
 * whole pixels rounded outward, so a box drawn on a small preview covers the
 * same thing at full resolution and never leaves a sliver along its edge.
 */
import { toPixels, type PixelRect, type Rect } from '../../redact/regions';

export type RedactStyle = 'solid' | 'pixelate' | 'blur';

export interface Region {
  rect: Rect;
  style: RedactStyle;
}

export interface PaintRequest {
  data: Uint8ClampedArray;
  width: number;
  height: number;
  regions: Region[];
  /** Pixelate block size in pixels; by default it scales with each box. */
  block?: number;
}

/** Big enough that a line of text inside the box loses its letter shapes. */
export function blockSize(w: number, h: number): number {
  return Math.max(8, Math.ceil(Math.max(w, h) / 12));
}

export function blurRadius(w: number, h: number): number {
  return Math.max(6, Math.round(Math.min(w, h) / 6));
}

function fill(data: Uint8ClampedArray, width: number, r: PixelRect) {
  for (let y = r.y; y < r.y + r.h; y++) {
    for (let x = r.x; x < r.x + r.w; x++) {
      const i = (y * width + x) * 4;
      data[i] = 0;
      data[i + 1] = 0;
      data[i + 2] = 0;
      data[i + 3] = 255;
    }
  }
}

function pixelate(data: Uint8ClampedArray, width: number, r: PixelRect, block: number) {
  for (let by = r.y; by < r.y + r.h; by += block) {
    for (let bx = r.x; bx < r.x + r.w; bx += block) {
      const x2 = Math.min(bx + block, r.x + r.w);
      const y2 = Math.min(by + block, r.y + r.h);
      const sum = [0, 0, 0, 0];
      let count = 0;
      for (let y = by; y < y2; y++) {
        for (let x = bx; x < x2; x++) {
          const i = (y * width + x) * 4;
          for (let c = 0; c < 4; c++) sum[c]! += data[i + c]!;
          count++;
        }
      }
      const avg = sum.map((s) => Math.round(s / count));
      for (let y = by; y < y2; y++) {
        for (let x = bx; x < x2; x++) data.set(avg, (y * width + x) * 4);
      }
    }
  }
}

/**
 * Three passes of a box blur, close to a Gaussian. Samples are taken only
 * inside the box (edges repeat), so the blur reads nothing from outside it and
 * writes nothing outside it.
 */
function blur(data: Uint8ClampedArray, width: number, r: PixelRect, radius: number) {
  const buf = new Float32Array(r.w * r.h * 4);
  for (let y = 0; y < r.h; y++) {
    for (let x = 0; x < r.w; x++) {
      const src = ((r.y + y) * width + r.x + x) * 4;
      for (let c = 0; c < 4; c++) buf[(y * r.w + x) * 4 + c] = data[src + c]!;
    }
  }
  const line = new Float32Array(Math.max(r.w, r.h) * 4);
  const pass = (len: number, count: number, at: (k: number, j: number) => number) => {
    for (let k = 0; k < count; k++) {
      for (let j = 0; j < len; j++) for (let c = 0; c < 4; c++) line[j * 4 + c] = buf[at(k, j) + c]!;
      const span = radius * 2 + 1;
      for (let c = 0; c < 4; c++) {
        let sum = 0;
        for (let t = -radius; t <= radius; t++) sum += line[Math.min(len - 1, Math.max(0, t)) * 4 + c]!;
        for (let j = 0; j < len; j++) {
          buf[at(k, j) + c] = sum / span;
          sum += line[Math.min(len - 1, j + radius + 1) * 4 + c]! - line[Math.max(0, j - radius) * 4 + c]!;
        }
      }
    }
  };
  for (let i = 0; i < 3; i++) {
    pass(r.w, r.h, (row, j) => (row * r.w + j) * 4);
    pass(r.h, r.w, (col, j) => (j * r.w + col) * 4);
  }
  for (let y = 0; y < r.h; y++) {
    for (let x = 0; x < r.w; x++) {
      const dst = ((r.y + y) * width + r.x + x) * 4;
      for (let c = 0; c < 4; c++) data[dst + c] = Math.round(buf[(y * r.w + x) * 4 + c]!);
    }
  }
}

/** Paint every region into `data`, in place, and return it. Solid boxes go last, so nothing is painted over them. */
export function paintRegions(req: PaintRequest): { data: Uint8ClampedArray; width: number; height: number } {
  const { data, width, height } = req;
  const order = [...req.regions].sort((a, b) => Number(a.style === 'solid') - Number(b.style === 'solid'));
  for (const region of order) {
    const px = toPixels(region.rect, width, height);
    if (region.style === 'solid') fill(data, width, px);
    else if (region.style === 'pixelate') pixelate(data, width, px, req.block ?? blockSize(px.w, px.h));
    else blur(data, width, px, blurRadius(px.w, px.h));
  }
  return { data, width, height };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** The smallest box the keyboard can shrink to: a stray keypress should not make it vanish. */
const MIN_SIDE = 0.01;

/** Arrow keys move the box; with Shift they resize it from the bottom-right corner. */
export function nudge(r: Rect, key: string, resize: boolean, step: number): Rect {
  const dx = key === 'ArrowRight' ? step : key === 'ArrowLeft' ? -step : 0;
  const dy = key === 'ArrowDown' ? step : key === 'ArrowUp' ? -step : 0;
  if (resize) {
    return { ...r, w: clamp(r.w + dx, MIN_SIDE, 1 - r.x), h: clamp(r.h + dy, MIN_SIDE, 1 - r.y) };
  }
  return { ...r, x: clamp(r.x + dx, 0, 1 - r.w), y: clamp(r.y + dy, 0, 1 - r.h) };
}

/** A box typed in pixels, as fractions of the image, clamped to it. */
export function fromPixels(px: PixelRect, width: number, height: number): Rect {
  const x = clamp(px.x, 0, width - 1);
  const y = clamp(px.y, 0, height - 1);
  const w = clamp(px.w, 1, width - x);
  const h = clamp(px.h, 1, height - y);
  return { x: x / width, y: y / height, w: w / width, h: h / height };
}

/** A starting box for "Add a box": centred, a quarter of each side, stepped so several do not overlap exactly. */
export function newBox(index: number): Rect {
  const shift = (index % 5) * 0.05;
  return { x: 0.375 + shift, y: 0.375 + shift, w: 0.25, h: 0.25 };
}
