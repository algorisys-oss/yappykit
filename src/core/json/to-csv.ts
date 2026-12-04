/**
 * A JSON array of objects written out as CSV.
 *
 * CSV is flat and JSON is not, so the work is in deciding where each value
 * goes. Nested objects become dot-path columns (address.city), because that is
 * what a spreadsheet user can filter and sort on. Arrays stay whole as JSON
 * text in one cell: spreading tags[0], tags[1] across columns makes the column
 * count depend on the longest list in the file, and nobody can sort on that.
 *
 * The columns are the union of every record's keys, in the order they first
 * appear, so a key that only the tenth record has still gets its column.
 */
import { isFormulaInjection, toCsvText, type Delimiter } from '../tabular/convert';

export type Scalar = string | number | boolean | null;

export class JsonInputError extends Error {
  override name = 'JsonInputError';
}

/**
 * The most text this runs on, on the main thread. 5 MB of JSON parses and
 * flattens in well under a second; past it a pasted dump could freeze the tab.
 */
export const MAX_JSON_CHARS = 5_000_000;

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v);

/** Parse JSON with the size cap and an error written for the person who pasted it. */
export function parseJsonInput(text: string): unknown {
  if (text.length > MAX_JSON_CHARS) {
    const mb = (text.length / 1_000_000).toFixed(1);
    throw new JsonInputError(`That is ${mb} MB of text. This tool takes up to 5 MB at a time: split the file and run it in parts.`);
  }
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new JsonInputError(`This is not valid JSON: ${err instanceof Error ? err.message : String(err)}`);
  }
}

/** One record as dot-path keys. A path seen twice keeps its first value and is reported. */
export function flattenRecord(record: Record<string, unknown>): { values: Record<string, Scalar>; clashes: string[] } {
  const values: Record<string, Scalar> = {};
  const clashes: string[] = [];
  const put = (key: string, v: Scalar) => {
    if (Object.prototype.hasOwnProperty.call(values, key)) clashes.push(key);
    else values[key] = v;
  };
  const walk = (obj: Record<string, unknown>, prefix: string) => {
    for (const [k, v] of Object.entries(obj)) {
      const key = prefix + k;
      if (isPlainObject(v) && Object.keys(v).length > 0) walk(v, `${key}.`);
      else if (v !== null && typeof v === 'object') put(key, JSON.stringify(v));
      else put(key, v === undefined ? null : (v as Scalar));
    }
  };
  walk(record, '');
  return { values, clashes };
}

/** Records from parsed JSON: an array of objects, one object, or a list of plain values. */
export function recordsFrom(data: unknown): Record<string, unknown>[] {
  if (isPlainObject(data)) return [data];
  if (!Array.isArray(data)) throw new JsonInputError('CSV needs an array of objects, like [{"id": 1, "name": "Ann"}].');
  if (data.length === 0) throw new JsonInputError('The JSON array is empty, so there are no rows to write.');
  // A list with no objects at all is one column; a mix wraps the odd values so no row is lost.
  return data.map((item) => (isPlainObject(item) ? item : { value: item }));
}

/** Flattened records and the union of their columns. */
export function flattenAll(records: Record<string, unknown>[]): {
  columns: string[];
  rows: Record<string, Scalar>[];
  clashes: string[];
} {
  const columns: string[] = [];
  const seen = new Set<string>();
  const clashes = new Set<string>();
  const rows = records.map((r) => {
    const f = flattenRecord(r);
    for (const c of f.clashes) clashes.add(c);
    for (const k of Object.keys(f.values)) {
      if (seen.has(k)) continue;
      seen.add(k);
      columns.push(k);
    }
    return f.values;
  });
  return { columns, rows, clashes: [...clashes] };
}

const NUMERIC = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;

export interface JsonToCsvOptions {
  delimiter?: Delimiter;
  /** A UTF-8 byte order mark, so Excel on Windows reads accented letters correctly. */
  bom?: boolean;
}

export interface JsonToCsvResult {
  csv: string;
  columns: string[];
  rows: number;
  warnings: string[];
}

const cellText = (v: Scalar | undefined): string => (v === null || v === undefined ? '' : String(v));

export function jsonToCsv(text: string, options: JsonToCsvOptions = {}): JsonToCsvResult {
  const data = parseJsonInput(text);
  const { columns, rows, clashes } = flattenAll(recordsFrom(data));
  const table = rows.map((r) => columns.map((c) => cellText(r[c])));

  const warnings: string[] = [];
  for (const c of clashes) warnings.push(`Two fields both become the column ${c}; the first one is kept.`);
  // JSON.parse has already rounded these, so the digits cannot be recovered
  // here; the person can only fix it at the source, by quoting the IDs.
  let big = 0;
  for (const r of rows) for (const v of Object.values(r)) if (typeof v === 'number' && Math.abs(v) > Number.MAX_SAFE_INTEGER) big++;
  if (big) {
    warnings.push(
      `${big} ${big === 1 ? 'number is' : 'numbers are'} larger than ${Number.MAX_SAFE_INTEGER}, so ${big === 1 ? 'it' : 'they'} may have lost digits on the way in. If they are IDs, put them in quotes in the JSON.`,
    );
  }
  let formulas = 0;
  for (const row of table) for (const cell of row) if (isFormulaInjection(cell) && !NUMERIC.test(cell)) formulas++;
  if (formulas) {
    warnings.push(
      `${formulas} ${formulas === 1 ? 'cell starts' : 'cells start'} with =, +, - or @, which Excel and Google Sheets may run as a formula.`,
    );
  }

  return {
    csv: toCsvText([columns, ...table], { delimiter: options.delimiter ?? ',', bom: options.bom }),
    columns,
    rows: rows.length,
    warnings,
  };
}
