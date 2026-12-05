import { checkOutput } from '../geometry/plan';

/**
 * A picture described as a list of shapes before anything is painted.
 *
 * The mockup, caption and text tools all draw the same few things: rounded
 * rectangles, dots, short strokes, a line of text, the visitor's picture. Each
 * tool's maths is a pure function from sizes to a Scene, and this one painter
 * draws any Scene on any 2D context: an OffscreenCanvas in the worker
 * (./draw.worker.ts) for the download, or the page canvas, scaled down, for the
 * live preview. Preview and download are then the same drawing by construction.
 */

/** One radius, or [top-left, top-right, bottom-right, bottom-left]. */
export type Radii = number | readonly [number, number, number, number];

export interface Shadow {
  colour: string;
  blur: number;
  y: number;
}

export type Op =
  | { op: 'rect'; x: number; y: number; w: number; h: number; r?: Radii; fill?: string; stroke?: string; line?: number; shadow?: Shadow; alpha?: number }
  | { op: 'circle'; cx: number; cy: number; r: number; fill: string }
  | { op: 'path'; points: ReadonlyArray<readonly [number, number]>; stroke: string; line: number; close?: boolean }
  | { op: 'image'; image: number; x: number; y: number; w: number; h: number; r?: Radii }
  | {
      op: 'text';
      text: string;
      /** The anchor point: left, centre or right edge by `align`, and the top of the line. */
      x: number;
      y: number;
      size: number;
      /** A CSS font-family stack. */
      font: string;
      colour: string;
      weight?: number;
      align?: 'left' | 'center' | 'right';
      /** Cut to this width with an ellipsis. */
      maxWidth?: number;
      outline?: { colour: string; width: number };
      shadow?: Shadow;
    };

export interface Scene {
  width: number;
  height: number;
  ops: Op[];
}

/** The calls the painter makes, so a test can record them. */
export interface ScenePainter<I> {
  fillStyle: unknown;
  strokeStyle: unknown;
  lineWidth: number;
  font: string;
  textAlign: CanvasTextAlign;
  textBaseline: CanvasTextBaseline;
  lineJoin: CanvasLineJoin;
  lineCap: CanvasLineCap;
  globalAlpha: number;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetY: number;
  imageSmoothingEnabled: boolean;
  imageSmoothingQuality: ImageSmoothingQuality;
  save(): void;
  restore(): void;
  beginPath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  arcTo(x1: number, y1: number, x2: number, y2: number, r: number): void;
  arc(x: number, y: number, r: number, start: number, end: number): void;
  closePath(): void;
  clip(): void;
  fill(): void;
  stroke(): void;
  clearRect(x: number, y: number, w: number, h: number): void;
  setTransform(a: number, b: number, c: number, d: number, e: number, f: number): void;
  drawImage(image: I, ...args: number[]): void;
  fillText(text: string, x: number, y: number): void;
  strokeText(text: string, x: number, y: number): void;
  measureText(text: string): TextMetrics;
}

/** Four corner radii, each no more than half the short side, so arcs never cross. */
export function radii(r: Radii | undefined, w: number, h: number): [number, number, number, number] {
  const cap = Math.max(0, Math.min(w, h) / 2);
  const four = typeof r === 'number' ? [r, r, r, r] : r ? [...r] : [0, 0, 0, 0];
  return four.map((v) => Math.max(0, Math.min(cap, v))) as [number, number, number, number];
}

/** The longest start of `text` that fits `max`, with an ellipsis when cut; empty when nothing fits. */
export function fitText(text: string, max: number, measure: (t: string) => number): string {
  if (measure(text) <= max) return text;
  const chars = [...text];
  for (let n = chars.length - 1; n > 0; n--) {
    const cut = `${chars.slice(0, n).join('').trimEnd()}…`;
    if (measure(cut) <= max) return cut;
  }
  return '';
}

export const fontOf = (size: number, font: string, weight = 400) => `${weight} ${size}px ${font}`;

function roundRect<I>(ctx: ScenePainter<I>, x: number, y: number, w: number, h: number, r: Radii | undefined) {
  const [tl, tr, br, bl] = radii(r, w, h);
  // arcTo rather than roundRect, which older Safari lacks on both canvases.
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.arcTo(x + w, y, x + w, y + h, tr);
  ctx.arcTo(x + w, y + h, x, y + h, br);
  ctx.arcTo(x, y + h, x, y, bl);
  ctx.arcTo(x, y, x + w, y, tl);
  ctx.closePath();
}

/**
 * Draw a scene at `scale` (1 for the download, less for the preview). Canvas
 * shadows are measured in device pixels whatever the transform, so they are
 * scaled here by hand or the preview's shadow would be too big.
 */
export function paintScene<I>(ctx: ScenePainter<I>, images: readonly I[], scene: Scene, scale = 1): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, scene.width * scale, scene.height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const shadow = (s: Shadow | undefined) => {
    ctx.shadowColor = s ? s.colour : 'transparent';
    ctx.shadowBlur = s ? s.blur * scale : 0;
    ctx.shadowOffsetY = s ? s.y * scale : 0;
  };
  for (const o of scene.ops) {
    ctx.save();
    if (o.op === 'rect') {
      shadow(o.shadow);
      ctx.globalAlpha = o.alpha ?? 1;
      roundRect(ctx, o.x, o.y, o.w, o.h, o.r);
      if (o.fill) {
        ctx.fillStyle = o.fill;
        ctx.fill();
      }
      if (o.stroke) {
        shadow(undefined);
        ctx.strokeStyle = o.stroke;
        ctx.lineWidth = o.line ?? 1;
        ctx.stroke();
      }
    } else if (o.op === 'circle') {
      ctx.beginPath();
      ctx.arc(o.cx, o.cy, o.r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = o.fill;
      ctx.fill();
    } else if (o.op === 'path') {
      const [first, ...rest] = o.points;
      if (first) {
        ctx.beginPath();
        ctx.moveTo(first[0], first[1]);
        for (const p of rest) ctx.lineTo(p[0], p[1]);
        if (o.close) ctx.closePath();
        ctx.strokeStyle = o.stroke;
        ctx.lineWidth = o.line;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
      }
    } else if (o.op === 'image') {
      if (radii(o.r, o.w, o.h).some((v) => v > 0)) {
        roundRect(ctx, o.x, o.y, o.w, o.h, o.r);
        ctx.clip();
      }
      ctx.drawImage(images[o.image]!, o.x, o.y, o.w, o.h);
    } else {
      ctx.font = fontOf(o.size, o.font, o.weight);
      ctx.textAlign = o.align ?? 'left';
      ctx.textBaseline = 'top';
      const text = o.maxWidth === undefined ? o.text : fitText(o.text, o.maxWidth, (t) => ctx.measureText(t).width);
      if (text) {
        if (o.outline && o.outline.width > 0) {
          ctx.lineJoin = 'round';
          ctx.lineWidth = o.outline.width;
          ctx.strokeStyle = o.outline.colour;
          ctx.strokeText(text, o.x, o.y);
        }
        shadow(o.shadow);
        ctx.fillStyle = o.colour;
        ctx.fillText(text, o.x, o.y);
      }
    }
    ctx.restore();
  }
}

export interface Surface<I> {
  ctx: ScenePainter<I>;
  toBlob(type: string, quality?: number): Promise<Blob>;
}

export interface SceneRequest<I = ImageBitmap> {
  bitmaps: I[];
  scene: Scene;
  /** PNG unless the tool keeps a JPEG a JPEG. */
  type?: string;
  quality?: number;
}

export async function render<I>(req: SceneRequest<I>, surface: (w: number, h: number) => Surface<I>): Promise<Blob> {
  const tooBig = checkOutput(req.scene.width, req.scene.height);
  if (tooBig) throw new Error(tooBig);
  const s = surface(req.scene.width, req.scene.height);
  paintScene(s.ctx, req.bitmaps, req.scene);
  return s.toBlob(req.type ?? 'image/png', req.quality);
}
