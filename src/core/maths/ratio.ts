/**
 * Ratios: simplest form, the missing term of a proportion, and sharing a total.
 */

function decimalPlaces(n: number): number {
  const [mantissa, exp] = String(n).split('e');
  const places = (mantissa!.split('.')[1] ?? '').length - Number(exp ?? 0);
  return Math.max(0, places);
}

function gcd(a: number, b: number): number {
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

function checkParts(parts: readonly number[]): void {
  if (parts.length < 2) throw new Error('A ratio needs at least two parts.');
  if (!parts.every((p) => Number.isFinite(p) && p > 0)) throw new Error('Every part of the ratio must be greater than 0.');
}

/** Decimals are scaled to whole numbers first, so 1.5 : 2.25 becomes 150 : 225 and then 2 : 3. */
export function simplifyRatio(parts: readonly number[]): number[] {
  checkParts(parts);
  const scale = 10 ** Math.max(...parts.map(decimalPlaces));
  const whole = parts.map((p) => Math.round(p * scale));
  if (!whole.every(Number.isSafeInteger)) throw new Error('Those parts have too many digits to simplify exactly.');
  const divisor = whole.reduce(gcd);
  return whole.map((w) => w / divisor);
}

/** x in a : b = c : x. */
export function solveProportion(a: number, b: number, c: number): number {
  if (a === 0) throw new Error('The first term cannot be 0: a : b = c : x has no answer then.');
  return (b * c) / a;
}

export function splitByRatio(total: number, parts: readonly number[]): number[] {
  checkParts(parts);
  const sum = parts.reduce((s, p) => s + p, 0);
  return parts.map((p) => (total * p) / sum);
}
