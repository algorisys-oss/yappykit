/**
 * The four percentage questions people actually ask.
 *
 * Change is measured against the starting value (80 to 100 is +25%, 100 to 80
 * is −20%), which is why the two directions differ. Difference has no starting
 * value, so it is measured against the average of the two and is the same both
 * ways round.
 */

export const percentOf = (pct: number, of: number): number => (pct / 100) * of;

export function whatPercent(part: number, whole: number): number {
  if (whole === 0) throw new Error('Cannot take a percentage of zero.');
  return (part / whole) * 100;
}

export function percentChange(from: number, to: number): number {
  if (from === 0) throw new Error('A change from zero has no percentage: any rise from zero is infinitely large.');
  return ((to - from) / Math.abs(from)) * 100;
}

export function percentDifference(a: number, b: number): number {
  const mean = (Math.abs(a) + Math.abs(b)) / 2;
  return mean === 0 ? 0 : (Math.abs(a - b) / mean) * 100;
}
