/**
 * Reading a ratio as people type it ("16:9", "3 to 2", "1,920 : 1,080") and
 * scaling it from one known part. Simplifying and sharing a total are in
 * ratio.ts.
 */

export function parseRatio(text: string): number[] {
  const typed = text.trim();
  if (typed === '') throw new Error('Enter a ratio, such as 16:9 or 3 to 2.');
  const pieces = typed.split(/\s*:\s*|\s+to\s+/i);
  if (pieces.length < 2) throw new Error('A ratio needs at least two parts, separated by colons: 16:9.');
  return pieces.map((piece) => {
    const cleaned = piece.replace(/[,\s_]/g, '');
    const n = Number(cleaned);
    if (cleaned === '' || !Number.isFinite(n)) throw new Error(`"${piece.trim()}" is not a number.`);
    if (n <= 0) throw new Error('Every part of the ratio must be greater than 0.');
    return n;
  });
}

/** Every part, given that part `index` is `value`: 16:9 with a width of 1920 is 1920:1080. */
export function scaleRatio(parts: readonly number[], index: number, value: number): number[] {
  const unit = value / parts[index]!;
  return parts.map((p, i) => (i === index ? value : p * unit));
}

/** The ratio divided by its last part, so 16:9 reads 1.78:1. */
export function unitRatio(parts: readonly number[]): number[] {
  const last = parts[parts.length - 1]!;
  return parts.map((p) => p / last);
}
