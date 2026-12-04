/**
 * The percentage questions ./percentage does not answer: the whole from a part,
 * and a value raised or lowered by a percentage, forwards and backwards.
 *
 * Going back is a division, not a subtraction: a price that rose 25% to 100
 * started at 80, because 25% of 80 is 20. Taking 25% off 100 gives 75, which
 * is the mistake most people make.
 */

export function wholeFromPart(part: number, pct: number): number {
  if (pct === 0) throw new Error('No number has a 0% share that is anything but zero, so the whole cannot be worked out.');
  return part / (pct / 100);
}

/** pct is signed: +25 raises by a quarter, −20 lowers by a fifth. */
export const applyChange = (value: number, pct: number): number => value * (1 + pct / 100);

export function beforeChange(after: number, pct: number): number {
  if (pct <= -100) throw new Error('After a fall of 100% every value is zero, so the starting value cannot be worked out.');
  return after / (1 + pct / 100);
}
