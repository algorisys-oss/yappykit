/**
 * Structural tidying: the stray spaces, the empty rows and columns, and the
 * header names that break code and formulas downstream ("E-mail Address ",
 * two columns both called "Name", a header left blank).
 *
 * Sheet Clean (./clean) removes duplicate rows and masks columns before
 * sharing; this is the other half, the shape of the table itself.
 */
import { isBlank, type Grid } from './grid';

export type HeaderStyle = 'keep' | 'snake' | 'camel' | 'title' | 'lower';

export interface TidyOptions {
  trim: boolean;
  /** Runs of spaces and tabs inside a cell become one space. */
  collapseSpaces: boolean;
  dropEmptyRows: boolean;
  dropEmptyColumns: boolean;
  headers: HeaderStyle;
}

export interface TidyResult {
  grid: Grid;
  changedCells: number;
  removedRows: number;
  removedColumns: string[];
  renamed: { from: string; to: string }[];
}

/** Letters and digits in any script; everything else separates words. */
const words = (s: string) => s.split(/[^\p{L}\p{N}]+/u).filter(Boolean);

export function headerName(raw: string, style: HeaderStyle): string {
  if (style === 'keep') return raw.replace(/\s+/g, ' ').trim();
  if (style === 'lower') return raw.replace(/\s+/g, ' ').trim().toLowerCase();
  // Split camelCase too, so "orderId" and "Order ID" both become order_id.
  const w = words(raw.replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2')).map((x) => x.toLowerCase());
  if (style === 'snake') return w.join('_');
  if (style === 'camel') return w.map((x, i) => (i ? x[0]!.toUpperCase() + x.slice(1) : x)).join('');
  return w.map((x) => x[0]!.toUpperCase() + x.slice(1)).join(' ');
}

export function tidyGrid(grid: Grid, opts: TidyOptions): TidyResult {
  let changedCells = 0;
  const clean = (v: string) => {
    let out = v;
    if (opts.trim) out = out.trim();
    if (opts.collapseSpaces) out = out.replace(/[ \t]{2,}/g, ' ');
    if (out !== v) changedCells++;
    return out;
  };

  const keep = grid.headers.map((_, c) => !opts.dropEmptyColumns || grid.rows.some((r) => !isBlank(r[c] ?? '')));
  const removedColumns = grid.headers.filter((_, c) => !keep[c]);
  const cols = grid.headers.map((_, c) => c).filter((c) => keep[c]);

  const rows: string[][] = [];
  let removedRows = 0;
  for (const row of grid.rows) {
    if (opts.dropEmptyRows && row.every(isBlank)) {
      removedRows++;
      continue;
    }
    rows.push(cols.map((c) => clean(row[c] ?? '')));
  }

  const sep = opts.headers === 'snake' ? '_' : opts.headers === 'camel' ? '' : ' ';
  const used = new Map<string, number>();
  const renamed: TidyResult['renamed'] = [];
  const headers = cols.map((c, i) => {
    const from = grid.headers[c]!;
    let name = headerName(from, opts.headers) || headerName(`column ${i + 1}`, opts.headers === 'keep' ? 'title' : opts.headers);
    // Unique names, so a table read by name loses no column.
    const n = (used.get(name.toLowerCase()) ?? 0) + 1;
    used.set(name.toLowerCase(), n);
    if (n > 1) name = `${name}${sep}${n}`;
    if (name !== from) renamed.push({ from, to: name });
    return name;
  });

  return { grid: { headers, rows }, changedCells, removedRows, removedColumns, renamed };
}
