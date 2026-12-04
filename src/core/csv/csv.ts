/**
 * Reading and writing delimited text for the CSV tools.
 *
 * core/tabular/convert has a CSV reader too, but its delimiter type stops at
 * comma, semicolon and tab, and it reads past a broken quote without saying
 * so. These tools also take pipe-separated files, and a validator is only
 * useful if the reader reports where a file is broken, so this one records
 * the line every row starts on, any quote that never closes, and any quote
 * mark sitting in the middle of an unquoted cell.
 */

export type Delimiter = ',' | ';' | '\t' | '|';

export const DELIMITERS: readonly { value: Delimiter; label: string; name: string }[] = [
  { value: ',', label: 'Comma', name: 'comma' },
  { value: ';', label: 'Semicolon', name: 'semicolon' },
  { value: '\t', label: 'Tab', name: 'tab' },
  { value: '|', label: 'Pipe', name: 'pipe' },
];

export const delimiterName = (d: Delimiter) => DELIMITERS.find((x) => x.value === d)!.name;

export class CsvInputError extends Error {
  override name = 'CsvInputError';
}

export interface Position {
  /** 1-based record number, blank lines included, so it matches a spreadsheet's row. */
  row: number;
  /** 1-based line in the text, which differs from row once a cell holds a line break. */
  line: number;
}

export interface Parsed {
  rows: string[][];
  /** The line each row starts on. */
  lines: number[];
  eol: '\n' | '\r\n';
  /** Where a quote opened that the text never closes. Every later cell is swallowed into it. */
  unclosed: Position | null;
  /** Quote marks inside an unquoted cell, or after a closing quote: kept as text. */
  stray: (Position & { column: number })[];
}

export function parseCsv(text: string, delimiter: Delimiter): Parsed {
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rows: string[][] = [];
  const lines: number[] = [];
  const stray: Parsed['stray'] = [];
  let row: string[] = [];
  let field = '';
  // 'start' = nothing read in this cell yet; 'quoted' = inside quotes;
  // 'closed' = after a closing quote; 'plain' = an unquoted cell.
  let state: 'start' | 'quoted' | 'closed' | 'plain' = 'start';
  let line = 1;
  let rowLine = 1;
  let openedAt: Position = { row: 1, line: 1 };

  const endRow = () => {
    row.push(field);
    rows.push(row);
    lines.push(rowLine);
    row = [];
    field = '';
    state = 'start';
  };
  const markStray = () => {
    const last = stray[stray.length - 1];
    const here = { row: rows.length + 1, line: rowLine, column: row.length + 1 };
    if (!last || last.row !== here.row || last.column !== here.column) stray.push(here);
  };

  for (let i = 0; i < src.length; i++) {
    const ch = src[i]!;
    if (state === 'quoted') {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else state = 'closed';
      } else {
        if (ch === '\n') line++;
        field += ch;
      }
      continue;
    }
    if (ch === delimiter) {
      row.push(field);
      field = '';
      state = 'start';
    } else if (ch === '\n') {
      endRow();
      line++;
      rowLine = line;
    } else if (ch === '\r') {
      if (src[i + 1] !== '\n') field += ch;
    } else if (ch === '"' && state === 'start') {
      state = 'quoted';
      openedAt = { row: rows.length + 1, line };
    } else {
      if (ch === '"' || state === 'closed') markStray();
      field += ch;
      state = state === 'start' ? 'plain' : state;
    }
  }
  const unclosed = state === 'quoted' ? openedAt : null;
  // A file not ending in a line break still has a last row; one that does has no empty row after it.
  if (field !== '' || row.length || state !== 'start') endRow();

  const firstBreak = src.indexOf('\n');
  const eol = firstBreak > 0 && src[firstBreak - 1] === '\r' ? '\r\n' : '\n';
  return { rows, lines, eol, unclosed, stray };
}

const isBlank = (r: readonly string[]) => r.length === 1 && r[0] === '';

/**
 * The delimiter that splits the first rows into the same number of columns.
 *
 * Counting occurrences is not enough: a comma-separated file of addresses can
 * hold more semicolons than commas. Consistency decides, as in
 * core/tabular/convert, and a tie goes to whichever gives more columns.
 */
export function detectDelimiter(text: string): Delimiter {
  const cut = text.length > 65536;
  const sample = text.slice(0, 65536);
  let best: Delimiter = ',';
  let bestScore = -1;
  for (const { value } of DELIMITERS) {
    let rows = parseCsv(sample, value).rows.filter((r) => !isBlank(r));
    if (cut) rows = rows.slice(0, -1);
    rows = rows.slice(0, 20);
    const first = rows[0]?.length ?? 0;
    if (first < 2) continue;
    const score = (rows.every((r) => r.length === first) ? 1000 : 0) + first;
    if (score > bestScore) {
      bestScore = score;
      best = value;
    }
  }
  return best;
}

export interface WriteOptions {
  delimiter: Delimiter;
  /** Quote every cell, for readers that expect it. Otherwise only where RFC 4180 needs it. */
  quoteAll?: boolean;
  eol?: '\n' | '\r\n';
}

export function writeCell(cell: string, delimiter: Delimiter, quoteAll = false): string {
  const needs = quoteAll || cell.includes(delimiter) || cell.includes('"') || cell.includes('\n') || cell.includes('\r');
  return needs ? `"${cell.replace(/"/g, '""')}"` : cell;
}

export function writeCsv(rows: readonly (readonly string[])[], o: WriteOptions): string {
  return rows.map((r) => r.map((c) => writeCell(c, o.delimiter, o.quoteAll)).join(o.delimiter)).join(o.eol ?? '\n');
}

/**
 * Short rows padded to `width`. Long rows are left whole: cutting them would
 * delete data the visitor has not seen, so they are only counted.
 */
export function fitRows(rows: readonly string[][], width: number): { rows: string[][]; short: number; long: number } {
  let short = 0;
  let long = 0;
  const out = rows.map((r) => {
    if (r.length > width) long++;
    if (r.length >= width) return r;
    short++;
    return [...r, ...Array<string>(width - r.length).fill('')];
  });
  return { rows: out, short, long };
}

/**
 * The most text these tools take. The parse itself runs in a worker, so a big
 * file cannot freeze the page, but the result still lands in a text box, and
 * a box holding much more than this gets slow to scroll and copy from.
 */
export const MAX_INPUT_CHARS = 5_000_000;

export function checkSize(text: string): void {
  if (text.length > MAX_INPUT_CHARS) {
    const mb = (text.length / 1_000_000).toFixed(1);
    throw new CsvInputError(`That is ${mb} MB of text. These tools take up to 5 MB at a time: split the file and run it in parts.`);
  }
}

export interface Table {
  delimiter: Delimiter;
  header: string[];
  body: string[][];
  eol: '\n' | '\r\n';
  /** How many cells held a stray quote mark, kept as text. */
  stray: number;
}

/** Text to header and rows, or a plain-language refusal when the text cannot be read safely. */
export function readTable(text: string, delimiter: Delimiter | 'auto'): Table {
  checkSize(text);
  if (!text.trim()) throw new CsvInputError('Paste some CSV first, or open a file.');
  const d = delimiter === 'auto' ? detectDelimiter(text) : delimiter;
  const p = parseCsv(text, d);
  if (p.unclosed) {
    throw new CsvInputError(
      `Row ${p.unclosed.row} (line ${p.unclosed.line}) opens a quote that is never closed, so everything after it would be read as one cell. Close the quote, or find it with the CSV Validator.`,
    );
  }
  const rows = p.rows.filter((r) => !isBlank(r));
  return { delimiter: d, header: rows[0] ?? [], body: rows.slice(1), eol: p.eol, stray: p.stray.length };
}

/** "sales.csv" to "sales-fixed.json": the input's name, so the output is easy to find beside it. */
export function outName(name: string, extension: string, suffix = ''): string {
  const stem = name.replace(/\.(csv|tsv|psv|txt|dat)$/i, '').trim() || 'data';
  return `${stem}${suffix}.${extension}`;
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;
