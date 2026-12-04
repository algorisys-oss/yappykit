/**
 * Organic blobs from a seed: as eight border-radius percentages, and as a
 * smooth SVG path.
 *
 * A blob is only worth keeping if it can be made again, so the shape comes
 * from a seeded generator, not from crypto randomness: the same seed and
 * settings give the same blob on any machine, and a seed can be written down
 * in a comment beside the CSS. random.ts is still where a new seed comes from.
 */
import { escapeHtml } from './escape';

/** A small fast seeded generator: the string is hashed (cyrb53-style) into mulberry32's state. */
export function seededRandom(seed: string): () => number {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < seed.length; i++) {
    const c = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  let a = h1 >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clampWild = (w: number) => Math.max(0, Math.min(100, w)) / 100;

/**
 * The border-radius value. Each edge's two radii add up to 100%: when they
 * add up to more, the browser shrinks every radius in the box to fit, and the
 * blob comes out flatter than it was drawn.
 */
export function blobRadius(seed: string, wildness: number): string {
  const rand = seededRandom(seed);
  const spread = clampWild(wildness) * 40;
  const v = () => Math.round(50 - spread + rand() * spread * 2);
  const [a, b, c, d] = [v(), v(), v(), v()];
  return `${a}% ${100 - a}% ${100 - b}% ${b}% / ${c}% ${d}% ${100 - d}% ${100 - c}%`;
}

const SIZE = 200;
const n1 = (x: number) => String(Math.round(Math.max(0, Math.min(SIZE, x)) * 10) / 10);

/**
 * A closed path through `points` points spaced evenly round a circle, each
 * pulled in toward the centre by a seeded amount. The curve through them is a
 * closed Catmull-Rom spline written as cubic Béziers, so it is smooth at every
 * point without any handles to place by hand.
 */
export function blobPath(seed: string, points: number, wildness: number): string {
  const rand = seededRandom(seed);
  const n = Math.max(3, Math.min(16, Math.round(points)));
  const R = SIZE * 0.42;
  const pull = clampWild(wildness) * 0.55;
  const c = SIZE / 2;
  const pts = Array.from({ length: n }, (_, i) => {
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    const r = R * (1 - pull * rand());
    return { x: c + Math.cos(angle) * r, y: c + Math.sin(angle) * r };
  });
  const at = (i: number) => pts[(i + n) % n]!;
  let d = `M${n1(pts[0]!.x)} ${n1(pts[0]!.y)}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n1(p1.x + (p2.x - p0.x) / 6)} ${n1(p1.y + (p2.y - p0.y) / 6)} ${n1(p2.x - (p3.x - p1.x) / 6)} ${n1(p2.y - (p3.y - p1.y) / 6)} ${n1(p2.x)} ${n1(p2.y)}`;
  }
  return `${d}Z`;
}

export function blobSvg(path: string, fill: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}"><path d="${path}" fill="${escapeHtml(fill)}"/></svg>`;
}
