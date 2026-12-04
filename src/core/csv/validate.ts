/**
 * What is wrong with a CSV, and where.
 *
 * Rows are numbered the way a spreadsheet numbers them, header first and blank
 * lines included. Lines are numbered the way a text editor does. The two part
 * company as soon as a quoted cell holds a line break, and a report that gives
 * only one of them sends somebody to the wrong place, so it gives both.
 */
import { checkSize, CsvInputError, delimiterName, detectDelimiter, parseCsv, plural, type Delimiter } from './csv';

export type IssueKind = 'unclosed' | 'columns' | 'quote' | 'header' | 'blank';

export interface Issue {
  row: number;
  line: number;
  kind: IssueKind;
  message: string;
}

export interface Validation {
  issues: Issue[];
  /** Every problem found, including those past the listing cap. */
  total: number;
  summary: string;
}

/** Past this a list stops helping; the count still covers everything. */
export const MAX_ISSUES = 500;

const where = (row: number, start: number, end: number) =>
  end > start ? `Row ${row} (lines ${start} to ${end})` : `Row ${row} (line ${start})`;

export function validateCsv(text: string, o: { delimiter: Delimiter | 'auto' }): Validation {
  checkSize(text);
  if (!text.trim()) throw new CsvInputError('Paste some CSV first, or open a file.');
  const d = o.delimiter === 'auto' ? detectDelimiter(text) : o.delimiter;
  const p = parseCsv(text, d);
  const found: Issue[] = [];
  let total = 0;
  const add = (issue: Issue) => {
    total++;
    if (found.length < MAX_ISSUES) found.push(issue);
  };

  const header = p.rows[0] ?? [];
  const seen = new Set<string>();
  header.forEach((h, i) => {
    const name = h.trim();
    if (!name) add({ row: 1, line: 1, kind: 'header', message: `Column ${i + 1} of the header has no name.` });
    else if (seen.has(name)) add({ row: 1, line: 1, kind: 'header', message: `Column ${i + 1} of the header repeats the name "${name}".` });
    seen.add(name);
  });

  const strayByRow = new Map<number, number[]>();
  for (const s of p.stray) strayByRow.set(s.row, [...(strayByRow.get(s.row) ?? []), s.column]);

  p.rows.forEach((r, i) => {
    const row = i + 1;
    const start = p.lines[i]!;
    const end = start + r.reduce((n, c) => n + (c.match(/\n/g)?.length ?? 0), 0);
    const at = where(row, start, end);
    if (p.unclosed?.row === row) {
      add({
        row,
        line: p.unclosed.line,
        kind: 'unclosed',
        message: `${where(row, p.unclosed.line, p.unclosed.line)} opens a quote that is never closed, so everything after it reads as one cell. Add the closing quote mark.`,
      });
      return;
    }
    if (r.length === 1 && r[0] === '') {
      add({ row, line: start, kind: 'blank', message: `${at} is blank.` });
      return;
    }
    for (const column of strayByRow.get(row) ?? []) {
      add({
        row,
        line: start,
        kind: 'quote',
        message: `${at}, column ${column}: a quote mark inside a cell that does not start with one. Most programs keep it as text and strict ones reject the file. Wrap the cell in quotes and double the mark ("") to be safe.`,
      });
    }
    if (i > 0 && r.length !== header.length) {
      add({ row, line: start, kind: 'columns', message: `${at} has ${plural(r.length, 'cell')}; the header has ${header.length}.` });
    }
  });

  const shape = `${delimiterName(d)}-separated`;
  const summary = total
    ? `${plural(total, 'problem')} found in ${plural(p.rows.length, 'row')}, ${shape}.`
    : `No problems found. ${plural(p.rows.length, 'row')} and ${plural(header.length, 'column')}, ${shape}.`;
  return { issues: found, total, summary };
}

export function reportText(v: Validation): string {
  const more = v.total - v.issues.length;
  return [v.summary, ...(v.issues.length ? [''] : []), ...v.issues.map((i) => i.message), ...(more ? [`...and ${more.toLocaleString('en')} more.`] : [])].join('\n');
}
