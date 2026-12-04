/**
 * border-radius, per corner and elliptical. Each corner has a horizontal and a
 * vertical radius; when they differ the corner is a quarter ellipse, and CSS
 * writes the horizontals, a slash, then the verticals.
 */

export interface Corner {
  x: number;
  y: number;
}

export interface RadiusSpec {
  unit: 'px' | '%';
  /** Top left, top right, bottom right, bottom left: the order CSS reads them in. */
  corners: [Corner, Corner, Corner, Corner];
}

export interface RadiusPreset {
  name: string;
  spec: RadiusSpec;
}

/**
 * The shortest list CSS expands back to the same four values. A missing fourth
 * copies the second, a missing third copies the first, a missing second copies
 * the first, so each step only drops a value that would be restored.
 */
export function collapse(v: readonly string[]): string[] {
  const [a, b, c, d] = v as [string, string, string, string];
  if (d !== b) return [a, b, c, d];
  if (c !== a) return [a, b, c];
  if (b !== a) return [a, b];
  return [a];
}

export function radiusValue(spec: RadiusSpec): string {
  const len = (n: number) => (n === 0 ? '0' : `${Math.round(n * 100) / 100}${spec.unit}`);
  const xs = collapse(spec.corners.map((c) => len(Math.max(0, c.x))));
  const ys = collapse(spec.corners.map((c) => len(Math.max(0, c.y))));
  const same = xs.length === ys.length && xs.every((v, i) => v === ys[i]);
  return same ? xs.join(' ') : `${xs.join(' ')} / ${ys.join(' ')}`;
}

const all = (unit: RadiusSpec['unit'], tl: number, tr: number, br: number, bl: number): RadiusSpec => ({
  unit,
  corners: [
    { x: tl, y: tl },
    { x: tr, y: tr },
    { x: br, y: br },
    { x: bl, y: bl },
  ],
});

export const RADIUS_PRESETS: readonly RadiusPreset[] = [
  { name: 'Rounded', spec: all('px', 12, 12, 12, 12) },
  { name: 'Pill', spec: all('px', 9999, 9999, 9999, 9999) },
  { name: 'Circle', spec: all('%', 50, 50, 50, 50) },
  { name: 'Leaf', spec: all('px', 48, 0, 48, 0) },
  { name: 'Speech bubble', spec: all('px', 24, 24, 24, 0) },
  { name: 'Tab', spec: all('px', 16, 16, 0, 0) },
  {
    name: 'Egg',
    spec: {
      unit: '%',
      corners: [
        { x: 50, y: 60 },
        { x: 50, y: 60 },
        { x: 50, y: 40 },
        { x: 50, y: 40 },
      ],
    },
  },
  {
    name: 'Blob',
    spec: {
      unit: '%',
      corners: [
        { x: 30, y: 30 },
        { x: 70, y: 30 },
        { x: 70, y: 70 },
        { x: 30, y: 70 },
      ],
    },
  },
];
