/**
 * Percentiles and quartiles, by the two methods Excel offers.
 *
 * There are at least nine published ways to define a percentile, and they give
 * different answers on small datasets. This uses Excel's two, since that is
 * the number most people will check against:
 *
 *   inclusive (PERCENTILE.INC, QUARTILE.INC, and the older PERCENTILE): the
 *     rank is p(n - 1) counted from 0, and a rank between two values is
 *     interpolated. P0 is the smallest value and P100 the largest. Also R's
 *     default (type 7) and NumPy's default ("linear").
 *   exclusive (PERCENTILE.EXC, QUARTILE.EXC): the rank is p(n + 1) counted
 *     from 1. Ranks outside 1 to n have no answer (Excel returns #NUM!), so
 *     small datasets have no extreme percentiles. Minitab and SPSS use this.
 *
 * Percentiles are taken as 0 to 100 rather than 0 to 1 so the rank arithmetic
 * stays exact: 30 x 3 / 100 is 0.9, while 0.3 x 3 is 0.8999999999999999.
 */

export type PercentileMethod = 'inclusive' | 'exclusive';

export const STANDARD_PERCENTILES = [10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 99] as const;

function at(sorted: readonly number[], rank: number): number {
  const lo = Math.floor(rank);
  const frac = rank - lo;
  const a = sorted[lo]!;
  return frac === 0 ? a : a + frac * (sorted[lo + 1]! - a);
}

/** The p-th percentile (0 to 100) of the values, or null where the exclusive method has none. */
export function percentile(values: readonly number[], p: number, method: PercentileMethod): number | null {
  if (!(p >= 0 && p <= 100)) throw new Error('A percentile is between 0 and 100.');
  if (values.length === 0) throw new Error('Enter at least one number.');
  const sorted = [...values].sort((a, b) => a - b);
  return percentileOfSorted(sorted, p, method);
}

function percentileOfSorted(sorted: readonly number[], p: number, method: PercentileMethod): number | null {
  const n = sorted.length;
  if (method === 'inclusive') return at(sorted, (p * (n - 1)) / 100);
  const rank = (p * (n + 1)) / 100;
  if (rank < 1 || rank > n) return null;
  return at(sorted, rank - 1);
}

export interface PercentileReport {
  count: number;
  min: number;
  max: number;
  q1: number | null;
  median: number;
  q3: number | null;
  iqr: number | null;
  /** Q1 - 1.5 IQR and Q3 + 1.5 IQR, Tukey's usual fences for an outlier. */
  lowerFence: number | null;
  upperFence: number | null;
  outliers: number[];
  percentiles: { p: number; value: number | null }[];
}

export function percentileReport(values: readonly number[], method: PercentileMethod): PercentileReport {
  if (values.length === 0) throw new Error('Enter at least one number.');
  const sorted = [...values].sort((a, b) => a - b);
  const q1 = percentileOfSorted(sorted, 25, method);
  const q3 = percentileOfSorted(sorted, 75, method);
  const iqr = q1 === null || q3 === null ? null : q3 - q1;
  const lowerFence = iqr === null ? null : q1! - 1.5 * iqr;
  const upperFence = iqr === null ? null : q3! + 1.5 * iqr;
  return {
    count: sorted.length,
    min: sorted[0]!,
    max: sorted[sorted.length - 1]!,
    q1,
    // Both methods agree on the median.
    median: percentileOfSorted(sorted, 50, 'inclusive')!,
    q3,
    iqr,
    lowerFence,
    upperFence,
    outliers: iqr === null ? [] : sorted.filter((x) => x < lowerFence! || x > upperFence!),
    percentiles: STANDARD_PERCENTILES.map((p) => ({ p, value: percentileOfSorted(sorted, p, method) })),
  };
}
