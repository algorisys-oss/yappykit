/**
 * Duplicate rows: the same row twice, or two rows that share a key such as an
 * email address. The first of each group is kept, so the result keeps the
 * file's order.
 */
import type { Grid } from './grid';

export interface DedupeOptions {
  /** Key columns by position; empty means the whole row. */
  columns: number[];
  ignoreCase: boolean;
  trim: boolean;
}

export interface DedupeResult {
  grid: Grid;
  removed: number;
  /** Each repeated key: its spreadsheet row numbers (header is 1), first one kept. */
  groups: { rows: number[]; values: string[] }[];
}

const GROUPS = 200;

export function findDuplicates(grid: Grid, opts: DedupeOptions): DedupeResult {
  const cols = opts.columns.length ? opts.columns : grid.headers.map((_, c) => c);
  const norm = (v: string) => {
    const t = opts.trim ? v.trim() : v;
    return opts.ignoreCase ? t.toLowerCase() : t;
  };
  const seen = new Map<string, number[]>();
  const rows: string[][] = [];
  grid.rows.forEach((row, r) => {
    // JSON of the values, so "x,y"+"z" and "x"+"y,z" are different keys.
    const key = JSON.stringify(cols.map((c) => norm(row[c] ?? '')));
    const at = seen.get(key);
    if (at) at.push(r);
    else {
      seen.set(key, [r]);
      rows.push(row);
    }
  });
  const groups: DedupeResult['groups'] = [];
  for (const at of seen.values()) {
    if (at.length < 2 || groups.length >= GROUPS) continue;
    groups.push({ rows: at.map((r) => r + 2), values: cols.map((c) => grid.rows[at[0]!]![c] ?? '') });
  }
  return { grid: { headers: grid.headers, rows }, removed: grid.rows.length - rows.length, groups };
}
