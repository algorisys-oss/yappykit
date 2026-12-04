/**
 * Rows of CSV, TSV or JSON written out as SQL INSERT statements.
 *
 * The rules that differ between databases are the whole point: how a name is
 * quoted, whether a backslash in a string is an escape (MySQL) or a backslash
 * (everyone else), how a boolean is spelled, and how many rows one INSERT may
 * carry. Getting any of them wrong gives SQL that fails, or worse, SQL that
 * runs and stores something else.
 */
import { detectDelimiter, parseCsvText, type Delimiter } from '../tabular/convert';

export type Dialect = 'postgresql' | 'mysql' | 'sqlite' | 'sqlserver';
export type Cell = string | number | boolean | null;
export type Format = 'auto' | 'csv' | 'tsv' | 'json';

export const DIALECTS: readonly { id: Dialect; label: string }[] = [
  { id: 'postgresql', label: 'PostgreSQL' },
  { id: 'mysql', label: 'MySQL / MariaDB' },
  { id: 'sqlite', label: 'SQLite' },
  { id: 'sqlserver', label: 'SQL Server' },
];

export interface Table {
  columns: string[];
  rows: Cell[][];
  /** True for JSON, whose values already have types; CSV and TSV cells are all text. */
  typed: boolean;
  warnings: string[];
}

export class InputError extends Error {}

function uniqueColumns(raw: string[], warnings: string[]): string[] {
  const seen = new Set<string>();
  return raw.map((h, i) => {
    let name = h.trim();
    if (!name) {
      name = `column_${i + 1}`;
      warnings.push(`Column ${i + 1} had no name, so it is called ${name}.`);
    }
    if (seen.has(name)) {
      let n = 2;
      while (seen.has(`${name}_${n}`)) n++;
      warnings.push(`There are two columns called ${name}; the second is called ${name}_${n}.`);
      name = `${name}_${n}`;
    }
    seen.add(name);
    return name;
  });
}

function readJson(text: string): Table {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (err) {
    throw new InputError(`This is not valid JSON: ${err instanceof Error ? err.message : String(err)}`);
  }
  const list = Array.isArray(data) ? data : [data];
  if (list.length === 0) throw new InputError('The JSON array is empty, so there are no rows to insert.');
  if (!list.every((r) => r !== null && typeof r === 'object' && !Array.isArray(r))) {
    throw new InputError('JSON rows must be objects, like [{"id": 1, "name": "Ann"}], so each key can become a column.');
  }
  const objects = list as Record<string, unknown>[];
  const columns: string[] = [];
  const seen = new Set<string>();
  for (const o of objects) {
    for (const k of Object.keys(o)) {
      if (seen.has(k)) continue;
      seen.add(k);
      columns.push(k);
    }
  }
  const cell = (v: unknown): Cell => {
    if (v === undefined || v === null) return null;
    if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return v;
    return JSON.stringify(v);
  };
  return { columns, rows: objects.map((o) => columns.map((c) => cell(o[c]))), typed: true, warnings: [] };
}

function readDelimited(text: string, delimiter: Delimiter): Table {
  const all = parseCsvText(text, delimiter).filter((r) => !(r.length === 1 && r[0] === ''));
  const header = all[0];
  if (!header) throw new InputError('Paste some rows first.');
  if (all.length < 2) throw new InputError('There is a header row but no rows under it to insert.');
  const warnings: string[] = [];
  const columns = uniqueColumns(header, warnings);
  let long = 0;
  const rows = all.slice(1).map((r) => {
    if (r.length > columns.length) long++;
    return columns.map((_, i) => r[i] ?? '');
  });
  if (long) {
    warnings.push(`${long} ${long === 1 ? 'row had' : 'rows had'} more cells than there are columns; the extra cells were left out.`);
  }
  return { columns, rows, typed: false, warnings };
}

/**
 * The most text this runs on. It works on the main thread, which is fine for
 * what people paste: 100,000 rows (4.4 MB) take about a quarter of a second.
 * Unbounded, a pasted dump could freeze the tab, so past this it says so.
 */
export const MAX_INPUT_CHARS = 5_000_000;

export function readRows(text: string, format: Format): Table {
  if (text.length > MAX_INPUT_CHARS) {
    const mb = (text.length / 1_000_000).toFixed(1);
    throw new InputError(`That is ${mb} MB of text. This tool takes up to 5 MB at a time: split the file and run it in parts.`);
  }
  const trimmed = text.trim();
  if (!trimmed) throw new InputError('Paste some rows first.');
  const kind = format === 'auto' ? (/^[[{]/.test(trimmed) ? 'json' : 'delimited') : format;
  if (kind === 'json') return readJson(trimmed);
  if (kind === 'tsv') return readDelimited(text, '\t');
  const guess = detectDelimiter(text);
  // Chosen as CSV, a tab-separated guess is wrong by definition; commas or semicolons it is.
  return readDelimited(text, kind === 'csv' && guess === '\t' ? ',' : guess);
}

const IDENT_QUOTES: Record<Dialect, [string, string]> = {
  postgresql: ['"', '"'],
  sqlite: ['"', '"'],
  mysql: ['`', '`'],
  sqlserver: ['[', ']'],
};

/** Quote a name. A dotted name is taken as schema.table and each part quoted. */
export function quoteIdent(name: string, dialect: Dialect): string {
  const [open, close] = IDENT_QUOTES[dialect];
  return name
    .split('.')
    .map((part) => open + part.split(close).join(close + close) + close)
    .join('.');
}

export function quoteValue(v: Cell, dialect: Dialect): string {
  if (v === null) return 'NULL';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'boolean') {
    if (dialect === 'postgresql' || dialect === 'mysql') return v ? 'TRUE' : 'FALSE';
    return v ? '1' : '0';
  }
  let s = v;
  if (dialect === 'mysql') s = s.replace(/\\/g, '\\\\');
  s = s.replace(/'/g, "''");
  return dialect === 'sqlserver' && /[^\x00-\x7f]/.test(s) ? `N'${s}'` : `'${s}'`;
}

const NUMBER = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/;

export interface InsertOptions {
  table: string;
  dialect: Dialect;
  batchSize: number;
  /** CSV and TSV only: an empty cell becomes NULL. */
  emptyAsNull: boolean;
  /** CSV and TSV only: text that is a plain number is written unquoted. */
  detectNumbers: boolean;
}

export const SQLSERVER_MAX_ROWS = 1000;

export function toInserts(t: Table, o: InsertOptions): { sql: string; notes: string[] } {
  const table = o.table.trim();
  if (!table) throw new InputError('Type a table name.');
  const notes: string[] = [];
  let batch = Math.max(1, Math.floor(o.batchSize) || 1);
  if (o.dialect === 'sqlserver' && batch > SQLSERVER_MAX_ROWS) {
    batch = SQLSERVER_MAX_ROWS;
    notes.push('SQL Server allows at most 1,000 rows in one INSERT ... VALUES, so batches were capped at 1,000.');
  }
  const value = (c: Cell): string => {
    if (!t.typed && typeof c === 'string') {
      if (o.emptyAsNull && c === '') return 'NULL';
      if (o.detectNumbers && NUMBER.test(c)) return c;
    }
    return quoteValue(c, o.dialect);
  };
  const head = `INSERT INTO ${quoteIdent(table, o.dialect)} (${t.columns.map((c) => quoteIdent(c, o.dialect)).join(', ')}) VALUES`;
  const statements: string[] = [];
  for (let i = 0; i < t.rows.length; i += batch) {
    const lines = t.rows.slice(i, i + batch).map((r) => `  (${r.map(value).join(', ')})`);
    statements.push(`${head}\n${lines.join(',\n')};`);
  }
  return { sql: statements.join('\n\n'), notes };
}
