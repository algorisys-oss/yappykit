/**
 * Sorting and filtering a table the way a person expects a spreadsheet to:
 * numbers as numbers, ISO dates in date order, text without regard to case
 * and with "item 2" before "item 10", and blanks always at the bottom.
 */
import { isBlank, toNumber, type Grid } from './grid';

const ISO_DATE = /^\d{4}-\d{2}(-\d{2})?([T ]\d{2}:\d{2}(:\d{2})?)?$/;
const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

/** Order of two non-blank values: numbers by value, then dates, then text. */
export function compareValues(a: string, b: string): number {
  const x = toNumber(a);
  const y = toNumber(b);
  if (x !== null && y !== null) return x - y;
  const p = a.trim();
  const q = b.trim();
  if (ISO_DATE.test(p) && ISO_DATE.test(q)) return p < q ? -1 : p > q ? 1 : 0;
  return collator.compare(p, q);
}

export interface SortKey {
  column: number;
  desc: boolean;
}

export function sortGrid(grid: Grid, keys: readonly SortKey[]): Grid {
  if (!keys.length) return grid;
  // Array.prototype.sort is stable, so rows that tie keep their file order.
  const rows = grid.rows.slice().sort((r1, r2) => {
    for (const k of keys) {
      const a = r1[k.column] ?? '';
      const b = r2[k.column] ?? '';
      const ea = isBlank(a);
      const eb = isBlank(b);
      if (ea || eb) {
        if (ea && eb) continue;
        return ea ? 1 : -1;
      }
      const d = compareValues(a, b);
      if (d !== 0) return k.desc ? -d : d;
    }
    return 0;
  });
  return { headers: grid.headers, rows };
}

export type FilterOp =
  | 'equals'
  | 'not-equals'
  | 'contains'
  | 'not-contains'
  | 'starts'
  | 'ends'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'empty'
  | 'not-empty';

export const FILTER_OPS: readonly { value: FilterOp; label: string; needsValue: boolean }[] = [
  { value: 'contains', label: 'contains', needsValue: true },
  { value: 'not-contains', label: 'does not contain', needsValue: true },
  { value: 'equals', label: 'is', needsValue: true },
  { value: 'not-equals', label: 'is not', needsValue: true },
  { value: 'starts', label: 'starts with', needsValue: true },
  { value: 'ends', label: 'ends with', needsValue: true },
  { value: 'gt', label: 'is more than', needsValue: true },
  { value: 'gte', label: 'is at least', needsValue: true },
  { value: 'lt', label: 'is less than', needsValue: true },
  { value: 'lte', label: 'is at most', needsValue: true },
  { value: 'empty', label: 'is blank', needsValue: false },
  { value: 'not-empty', label: 'is not blank', needsValue: false },
];

/** Comparisons only between like values: "abc" is not more than 1. */
function ordered(cell: string, target: string): number | null {
  const x = toNumber(cell);
  const y = toNumber(target);
  if (x !== null && y !== null) return x - y;
  const a = cell.trim();
  const b = target.trim();
  if (ISO_DATE.test(a) && ISO_DATE.test(b)) return a < b ? -1 : a > b ? 1 : 0;
  return null;
}

export function matches(cell: string, op: FilterOp, target: string): boolean {
  const a = cell.trim().toLowerCase();
  const b = target.trim().toLowerCase();
  switch (op) {
    case 'empty':
      return a === '';
    case 'not-empty':
      return a !== '';
    case 'equals':
      return a === b || (toNumber(a) !== null && toNumber(a) === toNumber(b));
    case 'not-equals':
      return !matches(cell, 'equals', target);
    case 'contains':
      return a.includes(b);
    case 'not-contains':
      return !a.includes(b);
    case 'starts':
      return a.startsWith(b);
    case 'ends':
      return a.endsWith(b);
    default: {
      const d = ordered(cell, target);
      if (d === null) return false;
      return op === 'gt' ? d > 0 : op === 'gte' ? d >= 0 : op === 'lt' ? d < 0 : d <= 0;
    }
  }
}

export interface Condition {
  column: number;
  op: FilterOp;
  value: string;
}

export function filterGrid(grid: Grid, conditions: readonly Condition[], match: 'all' | 'any'): Grid {
  if (!conditions.length) return grid;
  const test = (row: string[]) => (c: Condition) => matches(row[c.column] ?? '', c.op, c.value);
  const rows = grid.rows.filter((row) => (match === 'all' ? conditions.every(test(row)) : conditions.some(test(row))));
  return { headers: grid.headers, rows };
}
