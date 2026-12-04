/**
 * The table shape the CSV tools share: a header row and rows of strings,
 * addressed by column position.
 *
 * Position rather than name, unlike ./parse, because real exports repeat
 * header names ("Name", "Name") and blank them, and a table keyed by header
 * silently loses the second column. Every value stays a string so a postcode
 * of 01234 is still 01234 when it is written back out.
 *
 * Reading and writing reuse ./convert: its delimiter guess, its RFC 4180
 * parser and writer, and its workbook reader.
 */
import { detectDelimiter, parseCsvText, readWorkbook, toCsvText, type Delimiter } from './convert';

export interface Grid {
  headers: string[];
  rows: string[][];
}

export interface ReadGrid extends Grid {
  delimiter: Delimiter;
  /** Sheets after the first in a workbook, which are not read. */
  skippedSheets?: string[];
}

/** The delimiter guess only needs the first lines; scanning a whole file for it is waste. */
const SAMPLE_CHARS = 64 * 1024;

/** Rows padded to one width, with names for every column a row brings in. */
function shape(raw: string[][]): Grid {
  const head = raw[0] ?? [];
  const body = raw.slice(1);
  let width = head.length;
  for (const row of body) if (row.length > width) width = row.length;
  const headers = Array.from({ length: width }, (_, i) => (head[i] ?? '').trim() || `Column ${i + 1}`);
  const rows = body.map((row) => (row.length === width ? row : Array.from({ length: width }, (_, i) => row[i] ?? '')));
  return { headers, rows };
}

export function gridFromText(text: string): ReadGrid {
  const delimiter = detectDelimiter(text.slice(0, SAMPLE_CHARS));
  if (!text.trim()) return { headers: [], rows: [], delimiter };
  return { ...shape(parseCsvText(text, delimiter)), delimiter };
}

/** A CSV, TSV or Excel file's first sheet as a grid. */
export async function readGrid(bytes: ArrayBuffer, name: string): Promise<ReadGrid> {
  if (/\.(xlsx|xlsm|xls|ods)$/i.test(name)) {
    const sheets = await readWorkbook(bytes);
    const first = sheets[0];
    if (!first) return { headers: [], rows: [], delimiter: ',' };
    return { ...shape(first.rows), delimiter: ',', skippedSheets: sheets.slice(1).map((s) => s.name) };
  }
  return gridFromText(new TextDecoder('utf-8').decode(bytes));
}

export function gridCsv(grid: Grid): string {
  return toCsvText([grid.headers, ...grid.rows]);
}

export function isBlank(value: string): boolean {
  return value.trim() === '';
}

/** Thousands groups must be complete, so "12,34" (a European decimal) is not read as 1234. */
const NUMBER = /^[-+]?(\d+|\d{1,3}(,\d{3})+)?(\.\d+)?([eE][-+]?\d+)?$/;

/** A cell as a number, or null when it is not plainly one. */
export function toNumber(value: string): number | null {
  const v = value.trim();
  if (!v || !NUMBER.test(v) || !/\d/.test(v.replace(/[eE].*$/, ''))) return null;
  const n = Number(v.replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
}

/** "sales.csv" + "sorted" is "sales-sorted.csv": the result never overwrites the original. */
export function outName(name: string, suffix: string): string {
  const stem = name.replace(/\.(csv|tsv|txt|xlsx?|xlsm|ods)$/i, '').trim() || 'data';
  return `${stem}-${suffix}.csv`;
}
