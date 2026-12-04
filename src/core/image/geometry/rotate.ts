import type { CanvasPlan, Size } from './plan';

/**
 * Turning a picture by any angle.
 *
 * A quarter turn is exact: the sides swap and no pixel is lost or invented.
 * Any other angle leaves the picture tilted inside a rectangle, and there are
 * two honest answers. "Expand" grows the canvas to the rotated bounds, so the
 * whole picture is kept and the corners are blank. "Crop" keeps the largest
 * rectangle of the original shape that lies wholly inside the turned picture,
 * so there are no blank corners and the result is smaller. Nothing is scaled
 * up in either case.
 *
 * Angles are clockwise, as people say "turn it right".
 */

export type RotateFit = 'expand' | 'crop';

/** Into [0, 360). */
export function normalizeAngle(deg: number): number {
  const a = deg % 360;
  return a < 0 ? a + 360 : a === 0 ? 0 : a;
}

export function isQuarterTurn(deg: number): boolean {
  return normalizeAngle(deg) % 90 === 0;
}

/** Exact on quarter turns: Math.cos(Math.PI / 2) is 6e-17, not 0, and that would ceil a 48 to 49. */
function trig(deg: number): { cos: number; sin: number } {
  const a = normalizeAngle(deg);
  if (a === 0) return { cos: 1, sin: 0 };
  if (a === 90) return { cos: 0, sin: 1 };
  if (a === 180) return { cos: -1, sin: 0 };
  if (a === 270) return { cos: 0, sin: -1 };
  const r = (a * Math.PI) / 180;
  return { cos: Math.cos(r), sin: Math.sin(r) };
}

const EPS = 1e-9;

export function rotatedSize(width: number, height: number, deg: number, fit: RotateFit): Size {
  const { cos, sin } = trig(deg);
  const c = Math.abs(cos);
  const s = Math.abs(sin);
  if (isQuarterTurn(deg)) return s === 1 ? { width: height, height: width } : { width, height };
  const boundW = width * c + height * s;
  const boundH = width * s + height * c;
  if (fit === 'expand') return { width: Math.ceil(boundW - EPS), height: Math.ceil(boundH - EPS) };
  // A centred W:H rectangle k times the original fits when both of its
  // projections onto the turned picture's axes stay within that picture.
  const k = Math.min(width / boundW, height / boundH);
  return {
    width: Math.max(1, Math.floor(k * width + EPS)),
    height: Math.max(1, Math.floor(k * height + EPS)),
  };
}

export function rotatePlan(width: number, height: number, deg: number, fit: RotateFit, background?: string): CanvasPlan {
  const out = rotatedSize(width, height, deg, fit);
  const { cos, sin } = trig(deg);
  return {
    width: out.width,
    height: out.height,
    ...(background ? { background } : {}),
    layers: [
      {
        image: 0,
        dest: { x: -width / 2, y: -height / 2, w: width, h: height },
        matrix: [cos, sin, -sin, cos, out.width / 2, out.height / 2],
      },
    ],
  };
}
