/**
 * Mean, median, mode and spread of a pasted list of numbers.
 *
 * A comma separates items, except in "1,000": a comma followed by exactly
 * three digits, with no space, is read as a thousands separator. "1,2,3" is
 * still three items, and "1, 000" is two.
 */

export interface Summary {
  count: number;
  sum: number;
  mean: number;
  median: number;
  /** The most common values, smallest first; empty when every value is equally common. */
  modes: number[];
  min: number;
  max: number;
  range: number;
  populationSd: number;
  sampleSd: number;
}

const NUMBER = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;
const GROUPED = /^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/;

function splitItems(text: string): string[] {
  return text
    .split(/[\s;]+/)
    .filter((t) => t !== '')
    .flatMap((t) => (GROUPED.test(t) ? [t.replace(/,/g, '')] : t.split(',')))
    .filter((t) => t !== '');
}

function readNumber(item: string, where: string): number {
  const n = Number(item);
  if (!NUMBER.test(item) || !Number.isFinite(n)) throw new Error(`"${item}" is not a number (${where}).`);
  return n;
}

export function parseList(text: string): number[] {
  return splitItems(text).map((item, i) => readNumber(item, `item ${i + 1}`));
}

export function summarize(values: readonly number[]): Summary {
  if (values.length === 0) throw new Error('Enter at least one number.');
  const sorted = [...values].sort((a, b) => a - b);
  const count = sorted.length;
  const sum = sorted.reduce((s, x) => s + x, 0);
  const mean = sum / count;
  const mid = Math.floor(count / 2);
  const median = count % 2 === 1 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;

  const counts = new Map<number, number>();
  for (const x of sorted) counts.set(x, (counts.get(x) ?? 0) + 1);
  const top = Math.max(...counts.values());
  const modes = counts.size > 1 && [...counts.values()].every((c) => c === top)
    ? []
    : [...counts].filter(([, c]) => c === top).map(([x]) => x);

  const squares = sorted.reduce((s, x) => s + (x - mean) ** 2, 0);
  const min = sorted[0]!;
  const max = sorted[count - 1]!;
  return {
    count,
    sum,
    mean,
    median,
    modes,
    min,
    max,
    range: max - min,
    populationSd: Math.sqrt(squares / count),
    sampleSd: count > 1 ? Math.sqrt(squares / (count - 1)) : 0,
  };
}

/** One "value weight" pair per line; blank lines are skipped. */
export function parsePairs(text: string): [number, number][] {
  const pairs: [number, number][] = [];
  text.split('\n').forEach((line, i) => {
    if (line.trim() === '') return;
    const items = splitItems(line);
    if (items.length !== 2) throw new Error(`Line ${i + 1} needs a value and a weight.`);
    pairs.push([readNumber(items[0]!, `line ${i + 1}`), readNumber(items[1]!, `line ${i + 1}`)]);
  });
  return pairs;
}

export function weightedMean(pairs: readonly (readonly [number, number])[]): { mean: number; totalWeight: number } {
  if (pairs.length === 0) throw new Error('Enter at least one value and weight.');
  const totalWeight = pairs.reduce((s, [, w]) => s + w, 0);
  if (totalWeight === 0) throw new Error('The weights add up to 0, so there is no weighted mean.');
  const mean = pairs.reduce((s, [x, w]) => s + x * w, 0) / totalWeight;
  return { mean, totalWeight };
}
