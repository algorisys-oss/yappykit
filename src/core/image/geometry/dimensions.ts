import { aspectRatio, printSize } from '@core/units/resolution';

/**
 * Every number people want about a picture's size, in one place. The ratio
 * in lowest terms and the print size come from the Resolution Calculator's
 * core; what is added here is the nearest common ratio, named even when it is
 * not close, because "nearest to 16:9" answers "will this fit a 16:9 slot?".
 */

/** The same list the Resolution Calculator names, landscape first. */
const COMMON: readonly (readonly [number, number])[] = [
  [1, 1], [5, 4], [4, 3], [3, 2], [16, 10], [16, 9], [2, 1], [21, 9], [32, 9],
];

export function nearestRatio(width: number, height: number): { label: string; exact: boolean } {
  const portrait = height > width;
  let best = { label: '1:1', exact: false, off: Infinity };
  for (const [long, short] of COMMON) {
    const [w, h] = portrait ? [short, long] : [long, short];
    // Compared on a log scale, so 2:1 is as far from 1:1 as 1:2 is.
    const off = Math.abs(Math.log(width / height / (w / h)));
    if (off < best.off) best = { label: `${w}:${h}`, exact: width * h === height * w, off };
  }
  return { label: best.label, exact: best.exact };
}

export function formatMegapixels(pixels: number): string {
  const mp = pixels / 1_000_000;
  return `${mp >= 1 ? mp.toFixed(1) : mp >= 0.01 ? mp.toFixed(2) : mp.toFixed(3)} MP`;
}

const two = (n: number) => String(Number(n.toFixed(2)));

export function describeImage(width: number, height: number, dpi: number) {
  const ratio = aspectRatio(width, height);
  const near = nearestRatio(width, height);
  const print = printSize(width, height, dpi);
  return {
    size: `${width} × ${height}`,
    ratio: ratio.exact,
    nearest: near.label,
    nearestExact: near.exact,
    decimal: ratio.decimal,
    megapixels: formatMegapixels(width * height),
    printIn: `${two(print.widthIn)} × ${two(print.heightIn)} in`,
    printCm: `${two(print.widthCm)} × ${two(print.heightCm)} cm`,
  };
}
