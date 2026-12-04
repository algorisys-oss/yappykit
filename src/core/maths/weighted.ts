/**
 * A weighted average with its working: each value times its weight, and the
 * share of the total weight each one carries. Built on ./average, which reads
 * the "value weight" lines and divides by the total weight, so weights do not
 * have to add up to 100.
 *
 * Weights are often written as percentages ("Exam 40%"), so a % sign is read
 * as nothing rather than refused.
 */
import { parsePairs, weightedMean } from './average';

/** 1 MB of text is about 100,000 lines, which read in a few tens of milliseconds. */
export const MAX_PAIRS_CHARS = 1_000_000;

export interface WeightedRow {
  value: number;
  weight: number;
  product: number;
  /** This row's weight over the total weight, from 0 to 1 when no weight is negative. */
  share: number;
}

export interface WeightedReport {
  mean: number;
  totalWeight: number;
  sumOfProducts: number;
  /** The ordinary mean of the values, for comparison. */
  plainMean: number;
  rows: WeightedRow[];
}

export function weightedReport(text: string): WeightedReport {
  if (text.length > MAX_PAIRS_CHARS) {
    const mb = (text.length / 1_000_000).toFixed(1);
    throw new Error(`That is ${mb} MB of text. This tool takes up to 1 MB at a time.`);
  }
  const pairs = parsePairs(text.replace(/%/g, ' '));
  const { mean, totalWeight } = weightedMean(pairs);
  const rows = pairs.map(([value, weight]) => ({ value, weight, product: value * weight, share: weight / totalWeight }));
  return {
    mean,
    totalWeight,
    sumOfProducts: rows.reduce((s, r) => s + r.product, 0),
    plainMean: pairs.reduce((s, [v]) => s + v, 0) / pairs.length,
    rows,
  };
}
