/**
 * Screen and image resolution: aspect ratio, pixel density and print size.
 *
 * Marketing names are loose. "21:9" monitors are really 64:27 (2560 × 1080)
 * and a 1366 × 768 laptop is 683:384, so a ratio within 2% of a common one is
 * named as "approximately" that ratio rather than left unnamed.
 */

const COMMON: readonly (readonly [number, number])[] = [
  [1, 1], [5, 4], [4, 3], [3, 2], [16, 10], [16, 9], [2, 1], [21, 9], [32, 9],
];
const NEAR = 0.02;
const CM_PER_IN = 2.54;

function gcd(a: number, b: number): number {
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

function checkPixels(width: number, height: number): void {
  if (!(Number.isSafeInteger(width) && Number.isSafeInteger(height) && width > 0 && height > 0)) {
    throw new Error('Width and height must be whole numbers of pixels, more than zero.');
  }
}

export interface AspectRatio {
  /** Lowest terms: 1366 × 768 is 683:384. */
  exact: string;
  /** The common name, "16:9" or "16:9 (approx.)"; null when nothing is within 2%. */
  common: string | null;
  /** Width ÷ height to 4 decimal places. */
  decimal: number;
}

export function aspectRatio(width: number, height: number): AspectRatio {
  checkPixels(width, height);
  const g = gcd(width, height);
  const value = width / height;
  const portrait = height > width;
  let best: { name: string; exact: boolean; off: number } | null = null;
  for (const [long, short] of COMMON) {
    const [w, h] = portrait ? [short, long] : [long, short];
    const off = Math.abs(value / (w / h) - 1);
    if (off <= NEAR && (best === null || off < best.off)) {
      best = { name: `${w}:${h}`, exact: width * h === height * w, off };
    }
  }
  return {
    exact: `${width / g}:${height / g}`,
    common: best === null ? null : best.exact ? best.name : `${best.name} (approx.)`,
    decimal: Math.round(value * 10_000) / 10_000,
  };
}

/** Pixels per inch along the diagonal. */
export function pixelDensity(width: number, height: number, diagonalIn: number): number {
  checkPixels(width, height);
  if (!(diagonalIn > 0)) throw new Error('The screen size must be more than zero inches.');
  return Math.hypot(width, height) / diagonalIn;
}

export function printSize(width: number, height: number, dpi: number) {
  checkPixels(width, height);
  if (!(dpi > 0)) throw new Error('Dots per inch must be more than zero.');
  const widthIn = width / dpi;
  const heightIn = height / dpi;
  return { widthIn, heightIn, widthCm: widthIn * CM_PER_IN, heightCm: heightIn * CM_PER_IN };
}

export function describeResolution(width: number, height: number) {
  const aspect = aspectRatio(width, height);
  const pixels = width * height;
  return { pixels, megapixels: pixels / 1_000_000, aspect };
}
