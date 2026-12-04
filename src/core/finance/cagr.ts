/** Compound annual growth rate: the one steady yearly rate that links two values. */

/** CAGR in percent: (end / start)^(1 / years) − 1. */
export function cagr(start: number, end: number, years: number): number {
  if (!(start > 0)) throw new Error('The starting value must be more than 0.');
  if (!(end >= 0)) throw new Error('The ending value cannot be negative.');
  if (!(years > 0)) throw new Error('Years must be more than 0.');
  return ((end / start) ** (1 / years) - 1) * 100;
}

/** The value after `years` of steady growth at `ratePct` a year. */
export function growAt(start: number, ratePct: number, years: number): number {
  return start * (1 + ratePct / 100) ** years;
}
