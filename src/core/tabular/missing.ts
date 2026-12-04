/**
 * Where a table has blanks, and the two honest ways to deal with them: drop
 * the rows, or fill the gaps with a value the user chose. A blank is empty
 * or only spaces.
 */
import { isBlank, type Grid } from './grid';

export interface MissingReport {
  columns: { name: string; empty: number }[];
  /** Blank cells in the whole table. */
  cells: number;
  rowsWithBlanks: number;
  completeRows: number;
  /** Rows where every cell is blank. */
  emptyRows: number;
  /** The first rows with blanks: spreadsheet row number (header is 1) and the blank columns. */
  examples: { row: number; blank: number[] }[];
}

const EXAMPLES = 200;

export function missingReport(grid: Grid): MissingReport {
  const perColumn = grid.headers.map(() => 0);
  let cells = 0;
  let rowsWithBlanks = 0;
  let emptyRows = 0;
  const examples: MissingReport['examples'] = [];
  grid.rows.forEach((row, r) => {
    const blank: number[] = [];
    row.forEach((v, c) => {
      if (isBlank(v)) {
        blank.push(c);
        perColumn[c]!++;
      }
    });
    if (!blank.length) return;
    cells += blank.length;
    rowsWithBlanks++;
    if (blank.length === row.length) emptyRows++;
    if (examples.length < EXAMPLES) examples.push({ row: r + 2, blank });
  });
  return {
    columns: grid.headers.map((name, c) => ({ name, empty: perColumn[c]! })),
    cells,
    rowsWithBlanks,
    completeRows: grid.rows.length - rowsWithBlanks,
    emptyRows,
    examples,
  };
}

/** Columns by position; an empty list means every column. */
export type MissingAction =
  | { kind: 'drop'; columns: number[] }
  | { kind: 'fill'; columns: number[]; with: 'value' | 'above'; value: string };

export interface MissingFix {
  grid: Grid;
  /** Rows dropped, or cells filled. */
  changed: number;
}

export function fixMissing(grid: Grid, action: MissingAction): MissingFix {
  const cols = action.columns.length ? action.columns : grid.headers.map((_, c) => c);
  if (action.kind === 'drop') {
    const rows = grid.rows.filter((row) => !cols.some((c) => isBlank(row[c] ?? '')));
    return { grid: { headers: grid.headers, rows }, changed: grid.rows.length - rows.length };
  }
  let changed = 0;
  const last = new Map<number, string>();
  const rows = grid.rows.map((row) => {
    const out = row.slice();
    for (const c of cols) {
      const v = out[c] ?? '';
      if (!isBlank(v)) {
        last.set(c, v);
        continue;
      }
      const fill = action.with === 'above' ? last.get(c) : action.value;
      if (fill === undefined || fill === v) continue;
      out[c] = fill;
      changed++;
    }
    return out;
  });
  return { grid: { headers: grid.headers, rows }, changed };
}
