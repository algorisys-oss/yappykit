/**
 * One delimiter to another: CSV to TSV, TSV to CSV, semicolons to commas.
 *
 * Swapping the characters with a find and replace breaks the moment a cell
 * holds the old or new delimiter ("Lee, Ann" in a CSV, "1,5" in a European
 * semicolon file). This parses the rows and writes them again, so a cell is
 * quoted exactly when the new delimiter needs it.
 */
import { delimiterName, plural, readTable, writeCell, writeCsv, type Delimiter } from './csv';

export interface ConvertOptions {
  from: Delimiter | 'auto';
  to: Delimiter;
}

export function convertDelimiter(text: string, o: ConvertOptions): { text: string; from: Delimiter; notes: string[] } {
  const t = readTable(text, o.from);
  const rows = [t.header, ...t.body];
  const out = writeCsv(rows, { delimiter: o.to, eol: t.eol });
  const notes = [
    t.delimiter === o.to
      ? `${plural(rows.length, 'row')}, already ${delimiterName(o.to)}-separated. Quoting was tidied; nothing else changed.`
      : `${plural(rows.length, 'row')}, read as ${delimiterName(t.delimiter)}-separated and written as ${delimiterName(o.to)}-separated.`,
  ];
  if (o.to === '\t') {
    // TSV has no quoting rule of its own. Excel and most libraries read
    // CSV-style quotes in it, but some database loaders do not.
    let quoted = 0;
    for (const r of rows) for (const c of r) if (writeCell(c, '\t') !== c) quoted++;
    if (quoted) {
      notes.push(
        `${plural(quoted, 'cell')} ${quoted === 1 ? 'holds' : 'hold'} a tab, a quote mark or a line break, so ${quoted === 1 ? 'it is' : 'they are'} wrapped in quotes. Excel reads that; a loader that splits on every tab will not.`,
      );
    }
  }
  if (t.stray) notes.push(`${plural(t.stray, 'cell')} had a quote mark in the middle; it was kept as text.`);
  return { text: out, from: t.delimiter, notes };
}
