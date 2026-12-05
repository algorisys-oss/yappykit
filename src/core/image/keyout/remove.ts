/**
 * Removing a solid background colour: a product shot on white, a logo on a
 * flat fill, a scan on grey. This is colour matching, not subject detection.
 * There is no model here, and a background with texture, shadow or a gradient
 * across it is beyond what a single colour can describe.
 *
 * Three ideas make it usable on real pictures:
 *
 *   - Tolerance. JPEG and lighting never leave a white background exactly
 *     white, so every pixel within a distance of the key colour counts.
 *   - Connected. By default only background that touches the edge of the
 *     picture is removed, by a flood fill from the border. The white of an eye
 *     or a shirt inside the subject is not touched, which is the difference
 *     between cutting out a person and punching holes in them.
 *   - Feather and un-mixing. Edge pixels are part subject, part background.
 *     They get partial alpha, and the background's share is taken out of their
 *     colour, so a cut-out placed on a dark page has no pale halo.
 */
import type { Raster } from '../pixels/raster';

export type RGB = readonly [number, number, number];

/** Outcome names for the tolerance. Distances are 0 to 1 across the RGB cube. */
export const STRENGTHS = {
  clean: { tolerance: 0.08, feather: 0.06 },
  balanced: { tolerance: 0.15, feather: 0.08 },
  more: { tolerance: 0.25, feather: 0.1 },
} as const;

export type Strength = keyof typeof STRENGTHS;

const MAX_DISTANCE = Math.sqrt(3) * 255;

export function colourDistance(r: number, g: number, b: number, key: RGB): number {
  const dr = r - key[0];
  const dg = g - key[1];
  const db = b - key[2];
  return Math.sqrt(dr * dr + dg * dg + db * db) / MAX_DISTANCE;
}

export function parseHex(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const h = m[1]!.length === 3 ? [...m[1]!].map((c) => c + c).join('') : m[1]!;
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

export function toHex(c: RGB): string {
  return `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
}

/** Indices of the pixels on the outer edge, each once. */
function borderIndices(w: number, h: number): number[] {
  const out: number[] = [];
  for (let x = 0; x < w; x++) {
    out.push(x);
    if (h > 1) out.push((h - 1) * w + x);
  }
  for (let y = 1; y < h - 1; y++) {
    out.push(y * w);
    if (w > 1) out.push(y * w + w - 1);
  }
  return out;
}

/**
 * The colour most of the border shares, and how much of the border that is.
 * Colours are grouped 16 levels a channel so JPEG noise lands in one group;
 * the answer is the average of the group's real pixels, not the group's corner.
 */
export function borderColour(r: Raster): { colour: [number, number, number]; share: number } {
  const groups = new Map<number, { n: number; r: number; g: number; b: number }>();
  const edge = borderIndices(r.width, r.height);
  for (const i of edge) {
    const o = i * 4;
    const red = r.data[o]!;
    const green = r.data[o + 1]!;
    const blue = r.data[o + 2]!;
    const k = ((red >> 4) << 8) | ((green >> 4) << 4) | (blue >> 4);
    const s = groups.get(k) ?? { n: 0, r: 0, g: 0, b: 0 };
    s.n++;
    s.r += red;
    s.g += green;
    s.b += blue;
    groups.set(k, s);
  }
  let best = { n: 0, r: 0, g: 0, b: 0 };
  for (const s of groups.values()) if (s.n > best.n) best = s;
  const n = Math.max(1, best.n);
  return {
    colour: [Math.round(best.r / n), Math.round(best.g / n), Math.round(best.b / n)],
    share: edge.length ? best.n / edge.length : 0,
  };
}

export interface RemoveOptions {
  key: RGB;
  tolerance: number;
  /** Width of the soft band past the tolerance; 0 is a hard edge. */
  feather: number;
  /** Only remove background that reaches the edge of the picture. */
  connected: boolean;
}

export interface RemoveResult {
  raster: Raster;
  /** Pixels made fully transparent. */
  cleared: number;
}

export function removeColour(src: Raster, o: RemoveOptions): RemoveResult {
  const { width: w, height: h } = src;
  const n = w * h;
  // Keep-amount per pixel from colour alone: 0 is background, 1 is subject.
  const keep = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const d = colourDistance(src.data[i * 4]!, src.data[i * 4 + 1]!, src.data[i * 4 + 2]!, o.key);
    keep[i] = d <= o.tolerance ? 0 : o.feather <= 0 || d >= o.tolerance + o.feather ? 1 : (d - o.tolerance) / o.feather;
  }

  if (o.connected) {
    // Flood from the border through anything not fully subject; whatever the
    // flood never reaches is inside the subject and is kept whole.
    const reached = new Uint8Array(n);
    const stack: number[] = [];
    for (const i of borderIndices(w, h)) {
      if (keep[i]! < 1 && !reached[i]) {
        reached[i] = 1;
        stack.push(i);
      }
    }
    while (stack.length) {
      const i = stack.pop()!;
      const x = i % w;
      const next = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w];
      for (const j of next) {
        if (j < 0 || j >= n || reached[j] || keep[j]! >= 1) continue;
        reached[j] = 1;
        stack.push(j);
      }
    }
    for (let i = 0; i < n; i++) if (!reached[i]) keep[i] = 1;
  }

  const out = new Uint8ClampedArray(src.data);
  let cleared = 0;
  for (let i = 0; i < n; i++) {
    const a = keep[i]!;
    if (a >= 1) continue;
    const o4 = i * 4;
    if (a <= 0) {
      out[o4 + 3] = 0;
      cleared++;
      continue;
    }
    // The pixel seen is a * subject + (1 - a) * key; solve for the subject.
    for (let c = 0; c < 3; c++) out[o4 + c] = (src.data[o4 + c]! - (1 - a) * o.key[c]!) / a;
    out[o4 + 3] = Math.round(src.data[o4 + 3]! * a);
  }
  return { raster: { width: w, height: h, data: out }, cleared };
}
