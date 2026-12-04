/**
 * Descriptive statistics of a pasted list of numbers, built on ./average
 * (which reads the list and gives mean, median and mode), with the spread
 * written out both ways: as if the numbers are the whole population (divide
 * by n) and as a sample from a larger one (divide by n - 1).
 *
 * Variance is computed in two passes, mean first and then squared distances
 * from it. The one-pass shortcut, sum of x squared minus n times the mean
 * squared, cancels away every digit when the values are large and close
 * together (readings around 1,000,000,000 that differ by a few units).
 */
import { parseList, summarize, type Summary } from './average';

/** 1 MB of text is about 150,000 numbers, which read and sort in a few tens of milliseconds. */
export const MAX_NUMBERS_CHARS = 1_000_000;

export function readNumbers(text: string): number[] {
  if (text.length > MAX_NUMBERS_CHARS) {
    const mb = (text.length / 1_000_000).toFixed(1);
    throw new Error(`That is ${mb} MB of text. This tool takes up to 1 MB of numbers at a time.`);
  }
  const values = parseList(text);
  if (values.length === 0) throw new Error('Enter at least one number.');
  return values;
}

/**
 * A number as people want to read it: ten significant digits, so 0.1 + 0.2
 * shows as 0.3 and 32 / 7 as 4.571428571, with no thousands separators so the
 * value pastes cleanly into a spreadsheet.
 */
export function display(n: number): string {
  return String(Number(n.toPrecision(10)));
}

export interface Description extends Omit<Summary, 'sampleSd' | 'populationSd'> {
  /** The sum of squared distances from the mean. */
  sumOfSquares: number;
  populationVariance: number;
  populationSd: number;
  /** Null for a single value: a sample of one says nothing about spread. */
  sampleVariance: number | null;
  sampleSd: number | null;
}

export function describeData(values: readonly number[]): Description {
  const s = summarize(values);
  const sumOfSquares = values.reduce((acc, x) => acc + (x - s.mean) ** 2, 0);
  const populationVariance = sumOfSquares / s.count;
  const sampleVariance = s.count > 1 ? sumOfSquares / (s.count - 1) : null;
  return {
    ...s,
    sumOfSquares,
    populationVariance,
    populationSd: Math.sqrt(populationVariance),
    sampleVariance,
    sampleSd: sampleVariance === null ? null : Math.sqrt(sampleVariance),
  };
}

export interface WorkingRow {
  x: number;
  deviation: number;
  square: number;
}

export interface Working {
  count: number;
  sum: number;
  mean: number;
  rows: WorkingRow[];
  sumOfSquares: number;
  populationVariance: number;
  populationSd: number;
  sampleVariance: number | null;
  sampleSd: number | null;
}

/** Every step of the standard deviation, in the order a textbook shows it. */
export function deviationWorking(values: readonly number[]): Working {
  const d = describeData(values);
  const rows = values.map((x) => {
    const deviation = x - d.mean;
    return { x, deviation, square: deviation ** 2 };
  });
  return {
    count: d.count,
    sum: d.sum,
    mean: d.mean,
    rows,
    sumOfSquares: d.sumOfSquares,
    populationVariance: d.populationVariance,
    populationSd: d.populationSd,
    sampleVariance: d.sampleVariance,
    sampleSd: d.sampleSd,
  };
}
