/**
 * Joining columns into one, and splitting one into several.
 *
 * Columns are picked by position, not by name, because a header can name two
 * columns the same and a merge must still know which is which. Short rows are
 * read as having empty cells, so a ragged file merges without shifting values
 * into the wrong column.
 */
import { CsvInputError, detectDelimiter, fitRows, parseCsv, plural, readTable, writeCsv, type Delimiter } from './csv';

/** The header row alone, for the column pickers. Reads only the start of the text. */
export function readHeader(text: string, delimiter: Delimiter | 'auto' = 'auto'): { delimiter: Delimiter; header: string[] } {
  const d = delimiter === 'auto' ? detectDelimiter(text) : delimiter;
  const first = parseCsv(text.slice(0, 65536), d).rows.find((r) => !(r.length === 1 && r[0] === ''));
  return { delimiter: d, header: first ?? [] };
}

const sepName = (s: string) => (s === ' ' ? 'space' : s === ',' ? 'comma' : s === '\t' ? 'tab' : `"${s}"`);

export interface MergeOptions {
  delimiter: Delimiter | 'auto';
  /** Column positions, in the order their values are joined. */
  columns: number[];
  separator: string;
  /** The merged column's header. Empty means the merged names joined by the separator. */
  name: string;
  /** Keep the original columns beside the merged one. */
  keep: boolean;
  /** Leave empty cells out, so "Ann" and "" do not make "Ann, ". */
  skipEmpty: boolean;
}

export function mergeColumns(text: string, o: MergeOptions): { text: string; notes: string[] } {
  const t = readTable(text, o.delimiter);
  const cols = [...new Set(o.columns)].filter((c) => c >= 0 && c < t.header.length);
  if (cols.length < 2) throw new CsvInputError('Pick at least two columns to merge.');
  const names = cols.map((c) => t.header[c]!);
  const name = o.name.trim() || names.join(o.separator);
  const chosen = new Set(cols);
  // In place of the first merged column, or after the last one when the originals stay.
  const at = o.keep ? Math.max(...cols) + 1 : Math.min(...cols);

  const build = (r: readonly string[], merged: string) => {
    const out: string[] = [];
    r.forEach((c, i) => {
      if (i === at) out.push(merged);
      if (o.keep || !chosen.has(i)) out.push(c);
    });
    if (at >= r.length) out.push(merged);
    return out;
  };
  const fitted = fitRows(t.body, t.header.length);
  const rows = [
    build(t.header, name),
    ...fitted.rows.map((r) => {
      const values = cols.map((c) => r[c]!);
      return build(r, (o.skipEmpty ? values.filter((v) => v !== '') : values).join(o.separator));
    }),
  ];
  const list = names.length === 2 ? `${names[0]} and ${names[1]}` : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  return {
    text: writeCsv(rows, { delimiter: t.delimiter, eol: t.eol }),
    notes: [`Merged ${list} into ${name}, in ${plural(t.body.length, 'row')}.`],
  };
}

export interface SplitOptions {
  delimiter: Delimiter | 'auto';
  column: number;
  separator: string;
  /** Most columns to make; the last one keeps the rest. 0 means as many as the longest value needs. */
  parts: number;
  /** Headers for the new columns; any not given are "<column> 1", "<column> 2" and so on. */
  names: string[];
  keep: boolean;
  /** Trim spaces around each piece, so "Lee, Ann" split on a comma gives "Ann", not " Ann". */
  trim: boolean;
}

export function splitColumn(text: string, o: SplitOptions): { text: string; notes: string[] } {
  if (o.separator === '') throw new CsvInputError('Type the separator to split on, such as a space or a comma.');
  const t = readTable(text, o.delimiter);
  const source = t.header[o.column];
  if (source === undefined) throw new CsvInputError('Pick the column to split.');
  const fitted = fitRows(t.body, t.header.length);

  let none = 0;
  let over = 0;
  const pieces = fitted.rows.map((r) => {
    let p = r[o.column]!.split(o.separator);
    if (p.length === 1 && r[o.column] !== '') none++;
    if (o.parts > 0 && p.length > o.parts) {
      over++;
      p = [...p.slice(0, o.parts - 1), p.slice(o.parts - 1).join(o.separator)];
    }
    return o.trim ? p.map((s) => s.trim()) : p;
  });
  const count = o.parts > 0 ? o.parts : Math.max(1, ...pieces.map((p) => p.length));
  const names = Array.from({ length: count }, (_, i) => o.names[i]?.trim() || `${source.trim() || 'column'} ${i + 1}`);

  const build = (r: readonly string[], added: readonly string[]) => [
    ...r.slice(0, o.column + (o.keep ? 1 : 0)),
    ...Array.from({ length: count }, (_, i) => added[i] ?? ''),
    ...r.slice(o.column + 1),
  ];
  const rows = [build(t.header, names), ...fitted.rows.map((r, i) => build(r, pieces[i]!))];

  const notes = [`Split ${source} into ${plural(count, 'column')}, in ${plural(t.body.length, 'row')}.`];
  if (none) notes.push(`${plural(none, 'row')} had no ${sepName(o.separator)}, so the whole value is in ${names[0]}.`);
  if (over) notes.push(`${plural(over, 'row')} had more parts than that; the rest is kept together in ${names[count - 1]}.`);
  return { text: writeCsv(rows, { delimiter: t.delimiter, eol: t.eol }), notes };
}
