/**
 * A CSV written back out the same way all the way down: one quoting rule,
 * trimmed cells, every row as wide as the header, one line ending.
 *
 * The aligned view is for reading, not for saving. A CSV padded with spaces is
 * a different CSV, since the spaces become part of each value.
 */
import { delimiterName, fitRows, plural, readTable, writeCsv, type Delimiter } from './csv';

export interface FormatOptions {
  delimiter: Delimiter | 'auto';
  quote: 'needed' | 'all';
  trim: boolean;
  /** Fill short rows with empty cells up to the header's width. */
  pad: boolean;
}

export const ALIGN_ROWS = 200;
const MAX_CELL = 40;

/** Columns padded to their widest cell, for reading in a monospace box. Lines
 * are trimmed at the end, so empty last cells leave no trailing blanks. */
export function alignRows(rows: readonly (readonly string[])[], limit: number): { text: string; shown: number } {
  const shown = rows.slice(0, limit).map((r) =>
    r.map((c) => {
      const flat = c.replace(/\r?\n/g, '↵');
      const chars = [...flat];
      return chars.length > MAX_CELL ? `${chars.slice(0, MAX_CELL - 1).join('')}…` : flat;
    }),
  );
  const widths: number[] = [];
  for (const r of shown) r.forEach((c, i) => (widths[i] = Math.max(widths[i] ?? 0, [...c].length)));
  const text = shown
    .map((r) => r.map((c, i) => (i === r.length - 1 ? c : c + ' '.repeat(widths[i]! - [...c].length + 2))).join('').trimEnd())
    .join('\n');
  return { text, shown: shown.length };
}

export function formatCsv(text: string, o: FormatOptions): { text: string; aligned: string; alignedRows: number; notes: string[] } {
  const t = readTable(text, o.delimiter);
  let trimmed = 0;
  let rows = [t.header, ...t.body];
  if (o.trim) {
    rows = rows.map((r) =>
      r.map((c) => {
        const s = c.trim();
        if (s !== c) trimmed++;
        return s;
      }),
    );
  }
  const fitted = o.pad ? fitRows(rows, t.header.length) : { rows, short: 0, long: rows.filter((r) => r.length > t.header.length).length };
  const out = writeCsv(fitted.rows, { delimiter: t.delimiter, quoteAll: o.quote === 'all', eol: t.eol });
  const aligned = alignRows(fitted.rows, ALIGN_ROWS);

  const notes = [`${plural(rows.length, 'row')} and ${plural(t.header.length, 'column')}, ${delimiterName(t.delimiter)}-separated.`];
  if (trimmed) notes.push(`Trimmed spaces from ${plural(trimmed, 'cell')}.`);
  if (fitted.short) notes.push(`Filled ${plural(fitted.short, 'short row')} with empty cells.`);
  if (fitted.long) {
    notes.push(`${plural(fitted.long, 'row')} ${fitted.long === 1 ? 'has' : 'have'} more cells than the header. ${fitted.long === 1 ? 'It was' : 'They were'} left whole: check ${fitted.long === 1 ? 'it' : 'them'} with the CSV Validator.`);
  }
  if (t.stray) notes.push(`${plural(t.stray, 'cell')} had a quote mark in the middle; it is now quoted properly.`);
  return { text: out, aligned: aligned.text, alignedRows: aligned.shown, notes };
}
