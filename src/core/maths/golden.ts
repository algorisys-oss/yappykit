/**
 * The golden ratio, φ = (1 + √5) / 2. Split a length so the whole is to the
 * longer part as the longer part is to the shorter, or step a size up and
 * down by φ.
 */

export const PHI = (1 + Math.sqrt(5)) / 2;

export function goldenSplit(total: number): { longer: number; shorter: number } {
  if (!(total > 0)) throw new Error('The length must be more than zero.');
  const longer = total / PHI;
  return { longer, shorter: total - longer };
}

/** base × φ^step for each step from -down to up. */
export function goldenScale(base: number, down: number, up: number): { step: number; value: number }[] {
  if (!(base > 0)) throw new Error('The base must be more than zero.');
  const out: { step: number; value: number }[] = [];
  for (let step = -down; step <= up; step++) out.push({ step, value: base * PHI ** step });
  return out;
}
