/**
 * Gradients as one model with two renderers: the CSS a person pastes, and the
 * canvas geometry the background generator paints a PNG with.
 *
 * The canvas half exists because canvas and CSS disagree about every default.
 * A canvas linear gradient runs between two points you give it; CSS derives the
 * line from an angle and stretches it so the corners land on the end colours.
 * A canvas radial gradient is a circle; CSS defaults to an ellipse sized to the
 * farthest corner. A canvas conic starts at 3 o'clock; CSS starts at 12. Each
 * function below is one of those conversions, so a PNG matches the preview.
 */

export interface Stop {
  color: string;
  /** Position along the gradient, 0 to 100 percent. */
  at: number;
}

export interface MeshPoint {
  color: string;
  x: number;
  y: number;
  /** How far the colour reaches before it is fully transparent, in percent. */
  size: number;
}

export type GradientSpec =
  | { kind: 'linear'; angle: number; stops: Stop[] }
  | { kind: 'radial'; shape: 'circle' | 'ellipse'; x: number; y: number; stops: Stop[] }
  | { kind: 'conic'; angle: number; x: number; y: number; stops: Stop[] }
  | { kind: 'mesh'; base: string; points: MeshPoint[] };

const clampPct = (n: number) => Math.max(0, Math.min(100, n));
const num = (n: number) => String(Math.round(n * 100) / 100);

/** Stops in position order and inside 0 to 100. CSS would clamp an out-of-order stop rather than sort it. */
export function sortStops(stops: readonly Stop[]): Stop[] {
  return stops.map((s) => ({ color: s.color, at: clampPct(s.at) })).sort((a, b) => a.at - b.at);
}

const stopList = (stops: readonly Stop[]) =>
  sortStops(stops)
    .map((s) => `${s.color} ${num(s.at)}%`)
    .join(', ');

/** The value of background-image for this gradient. */
export function gradientCss(spec: GradientSpec): string {
  switch (spec.kind) {
    case 'linear':
      return `linear-gradient(${num(spec.angle)}deg, ${stopList(spec.stops)})`;
    case 'radial':
      return `radial-gradient(${spec.shape} at ${num(spec.x)}% ${num(spec.y)}%, ${stopList(spec.stops)})`;
    case 'conic':
      return `conic-gradient(from ${num(spec.angle)}deg at ${num(spec.x)}% ${num(spec.y)}%, ${stopList(spec.stops)})`;
    case 'mesh':
      return spec.points
        .map((p) => `radial-gradient(at ${num(p.x)}% ${num(p.y)}%, ${p.color} 0px, transparent ${num(p.size)}%)`)
        .join(', ');
  }
}

/**
 * The declarations to paste. A background-color goes first: for a mesh it is
 * the colour the blobs fade into, and for the others it is what a browser that
 * cannot draw the gradient shows instead of nothing.
 */
export function gradientDeclarations(spec: GradientSpec): string {
  const fallback = spec.kind === 'mesh' ? spec.base : (sortStops(spec.stops)[0]?.color ?? 'transparent');
  return `background-color: ${fallback};\nbackground-image: ${gradientCss(spec)};`;
}

/** The two points a canvas linear gradient needs to match a CSS angle in a w x h box. */
export function linearGradientLine(angle: number, w: number, h: number) {
  const a = (angle * Math.PI) / 180;
  const dx = Math.sin(a);
  const dy = -Math.cos(a);
  const half = (Math.abs(w * dx) + Math.abs(h * dy)) / 2;
  const cx = w / 2;
  const cy = h / 2;
  return { x0: cx - dx * half, y0: cy - dy * half, x1: cx + dx * half, y1: cy + dy * half };
}

/** CSS's default radial size, farthest-corner, as the radii of a circle or ellipse. */
export function radialRadii(shape: 'circle' | 'ellipse', xPct: number, yPct: number, w: number, h: number) {
  const x = (xPct / 100) * w;
  const y = (yPct / 100) * h;
  const fx = Math.max(x, w - x);
  const fy = Math.max(y, h - y);
  if (shape === 'circle') {
    const r = Math.hypot(fx, fy);
    return { rx: r, ry: r };
  }
  return { rx: fx * Math.SQRT2, ry: fy * Math.SQRT2 };
}

/** A canvas conic gradient starts at 3 o'clock; CSS's starts at 12. */
export function conicStartRadians(cssAngle: number): number {
  return ((cssAngle - 90) * Math.PI) / 180;
}

/** The part of a 2D context the painter uses, so OffscreenCanvas and a test double both fit. */
type Ctx = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;

/** Paint the gradient over a w x h canvas, matching what the CSS draws. */
export function paintGradient(ctx: Ctx, spec: GradientSpec, w: number, h: number): void {
  const addStops = (g: CanvasGradient, stops: readonly Stop[]) => {
    for (const s of sortStops(stops)) g.addColorStop(s.at / 100, s.color);
  };
  ctx.save();
  if (spec.kind === 'linear') {
    const l = linearGradientLine(spec.angle, w, h);
    const g = ctx.createLinearGradient(l.x0, l.y0, l.x1, l.y1);
    addStops(g, spec.stops);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (spec.kind === 'radial') {
    const { rx, ry } = radialRadii(spec.shape, spec.x, spec.y, w, h);
    const cx = (spec.x / 100) * w;
    const cy = (spec.y / 100) * h;
    // Canvas only draws circles, so an ellipse is a circle in a stretched space.
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    addStops(g, spec.stops);
    ctx.fillStyle = g;
    ctx.fillRect(-cx, (-cy * rx) / ry, w, (h * rx) / ry);
  } else if (spec.kind === 'conic') {
    const g = ctx.createConicGradient(conicStartRadians(spec.angle), (spec.x / 100) * w, (spec.y / 100) * h);
    addStops(g, spec.stops);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.fillStyle = spec.base;
    ctx.fillRect(0, 0, w, h);
    // Each blob is CSS's default ellipse at farthest-corner, fading out at `size`.
    for (const p of spec.points) {
      const { rx, ry } = radialRadii('ellipse', p.x, p.y, w, h);
      const cx = (p.x / 100) * w;
      const cy = (p.y / 100) * h;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, p.color);
      g.addColorStop(clampPct(p.size) / 100, transparentOf(p.color));
      ctx.fillStyle = g;
      ctx.fillRect(-cx, (-cy * rx) / ry, w, (h * rx) / ry);
      ctx.restore();
    }
  }
  ctx.restore();
}

/**
 * The same colour at zero alpha. CSS interpolates gradients in premultiplied
 * colour, so fading to "transparent" keeps the hue; canvas does not, and fading
 * to rgba(0,0,0,0) would drag the edge of every blob through grey.
 */
export function transparentOf(color: string): string {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return 'rgba(0,0,0,0)';
  const hex = m[1]!.length === 3 ? [...m[1]!].map((c) => c + c).join('') : m[1]!;
  const n = parseInt(hex, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},0)`;
}
