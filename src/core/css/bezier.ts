/**
 * cubic-bezier() easing curves. The curve runs from (0,0) to (1,1) with two
 * control points; CSS requires their x between 0 and 1 (time cannot run
 * backwards) but lets y go outside, which is how a curve overshoots.
 */
export type Bezier = readonly [number, number, number, number];

const KEYWORDS: ReadonlyArray<[string, Bezier]> = [
  ['ease', [0.25, 0.1, 0.25, 1]],
  ['linear', [0, 0, 1, 1]],
  ['ease-in', [0.42, 0, 1, 1]],
  ['ease-out', [0, 0, 0.58, 1]],
  ['ease-in-out', [0.42, 0, 0.58, 1]],
];

export const BEZIER_PRESETS: ReadonlyArray<{ name: string; value: Bezier }> = [
  ...KEYWORDS.map(([name, value]) => ({ name, value })),
  { name: 'ease-out-expo', value: [0.16, 1, 0.3, 1] },
  { name: 'ease-in-expo', value: [0.7, 0, 0.84, 0] },
  { name: 'ease-in-out-cubic', value: [0.65, 0, 0.35, 1] },
  { name: 'ease-out-back', value: [0.34, 1.56, 0.64, 1] },
  { name: 'ease-in-back', value: [0.36, 0, 0.66, -0.56] },
  { name: 'ease-in-out-back', value: [0.68, -0.6, 0.32, 1.6] },
];

const r2 = (n: number) => Math.round(n * 100) / 100;

export function clampBezier([x1, y1, x2, y2]: Bezier): Bezier {
  const cx = (x: number) => Math.min(1, Math.max(0, x));
  const cy = (y: number) => Math.min(2, Math.max(-1, y));
  return [r2(cx(x1)), r2(cy(y1)), r2(cx(x2)), r2(cy(y2))];
}

export function bezierCss(p: Bezier): string {
  const v = p.map(r2);
  const named = KEYWORDS.find(([, k]) => k.every((n, i) => n === v[i]));
  return named ? named[0] : `cubic-bezier(${v.join(', ')})`;
}

/** The point on the curve at parameter t, for drawing it. */
export function bezierAt([x1, y1, x2, y2]: Bezier, t: number): { x: number; y: number } {
  const u = 1 - t;
  const a = 3 * u * u * t;
  const b = 3 * u * t * t;
  const c = t * t * t;
  return { x: a * x1 + b * x2 + c, y: a * y1 + b * y2 + c };
}
