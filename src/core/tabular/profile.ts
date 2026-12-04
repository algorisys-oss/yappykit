/**
 * What each column of a table holds: its type, how full it is, its spread and
 * its most common values. The questions asked of a CSV before trusting it.
 */
import { isBlank, toNumber, type Grid } from './grid';

export type ColumnType = 'integer' | 'number' | 'mixed' | 'date' | 'boolean' | 'text' | 'empty';

export interface ColumnProfile {
  name: string;
  type: ColumnType;
  filled: number;
  empty: number;
  distinct: number;
  /** Numeric spread: set for integer, number and mixed columns. */
  min?: number;
  max?: number;
  mean?: number;
  sum?: number;
  /** Set for date columns whose values are all ISO, which sort as text. */
  earliest?: string;
  latest?: string;
  /** For a mixed column: a few values that are not numbers. */
  odd?: string[];
  top: { value: string; count: number }[];
}

export interface GridProfile {
  rows: number;
  columns: ColumnProfile[];
}

const TOP = 5;
/** A column this numeric is a number column with typos, which is worth saying. */
const MIXED_SHARE = 0.8;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/;
const OTHER_DATE = /^\d{1,2}[/.-]\d{1,2}[/.-](\d{2}|\d{4})$/;
const BOOLEAN = /^(true|false|yes|no|y|n)$/i;

export function profileColumn(name: string, values: readonly string[]): ColumnProfile {
  const counts = new Map<string, number>();
  let empty = 0;
  let numeric = 0;
  let integers = 0;
  let iso = 0;
  let dates = 0;
  let booleans = 0;
  let min = Infinity;
  let max = -Infinity;
  let sum = 0;
  let earliest = '';
  let latest = '';
  const odd: string[] = [];

  for (const raw of values) {
    if (isBlank(raw)) {
      empty++;
      continue;
    }
    const v = raw.trim();
    counts.set(v, (counts.get(v) ?? 0) + 1);
    const n = toNumber(v);
    if (n !== null) {
      numeric++;
      if (Number.isInteger(n) && !v.includes('.')) integers++;
      if (n < min) min = n;
      if (n > max) max = n;
      sum += n;
    } else if (odd.length < 3 && !odd.includes(v)) odd.push(v);
    if (ISO_DATE.test(v)) {
      iso++;
      dates++;
      if (!earliest || v < earliest) earliest = v;
      if (!latest || v > latest) latest = v;
    } else if (OTHER_DATE.test(v)) dates++;
    if (BOOLEAN.test(v)) booleans++;
  }

  const filled = values.length - empty;
  let type: ColumnType = 'text';
  if (filled === 0) type = 'empty';
  else if (numeric === filled) type = integers === filled ? 'integer' : 'number';
  else if (dates === filled) type = 'date';
  else if (booleans === filled) type = 'boolean';
  else if (numeric / filled >= MIXED_SHARE) type = 'mixed';

  // Sort is stable, so equal counts keep the order values first appeared in.
  const top = [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, TOP)
    .map(([value, count]) => ({ value, count }));

  const profile: ColumnProfile = { name, type, filled, empty, distinct: counts.size, top };
  if (type === 'integer' || type === 'number' || type === 'mixed') {
    Object.assign(profile, { min, max, sum, mean: sum / numeric });
  }
  if (type === 'mixed') profile.odd = odd;
  if (type === 'date' && iso === filled) Object.assign(profile, { earliest, latest });
  return profile;
}

export function profileGrid(grid: Grid): GridProfile {
  return {
    rows: grid.rows.length,
    columns: grid.headers.map((h, c) => profileColumn(h, grid.rows.map((r) => r[c] ?? ''))),
  };
}
