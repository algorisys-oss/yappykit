/**
 * CSV to a JSON array of objects, one per row, keyed by the header row.
 *
 * Every CSV cell is text. Turning "42" into 42 is what most people want, and
 * turning the ZIP code "02139" into 2139 is what nobody wants, so detection is
 * a choice the visitor makes and it is deliberately narrow.
 */
import { delimiterName, fitRows, plural, readTable, type Delimiter } from './csv';

export type Value = string | number | boolean | null;

const NUMBER = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/;

/** A cell as a JSON value: a number or boolean only when nothing is lost by it. */
export function detectValue(cell: string): Value {
  if (cell === '') return null;
  const lower = cell.toLowerCase();
  if (lower === 'true') return true;
  if (lower === 'false') return false;
  if (!NUMBER.test(cell)) return cell;
  const n = Number(cell);
  // Past 2^53 a double rounds the integer, so an order id would change.
  if (!Number.isFinite(n) || (Number.isInteger(n) && !Number.isSafeInteger(n) && !/[.eE]/.test(cell))) return cell;
  return n;
}

/** Header names made usable as keys: blanks named, repeats numbered. */
export function uniqueKeys(raw: readonly string[], notes: string[]): string[] {
  const seen = new Set<string>();
  return raw.map((h, i) => {
    let name = h.trim();
    if (!name) {
      name = `column_${i + 1}`;
      notes.push(`Column ${i + 1} had no name, so it is called ${name}.`);
    }
    if (seen.has(name)) {
      let n = 2;
      while (seen.has(`${name}_${n}`)) n++;
      notes.push(`There are two columns called ${name}; the second is called ${name}_${n}.`);
      name = `${name}_${n}`;
    }
    seen.add(name);
    return name;
  });
}

export interface JsonOptions {
  delimiter: Delimiter | 'auto';
  types: 'text' | 'detect';
}

export function csvToJson(text: string, o: JsonOptions): { json: string; notes: string[] } {
  const t = readTable(text, o.delimiter);
  const notes: string[] = [];
  const keys = uniqueKeys(t.header, notes);
  const fitted = fitRows(t.body, keys.length);
  const widest = Math.max(keys.length, ...t.body.map((r) => r.length));
  // Extra cells keep their place under a numbered key rather than vanish.
  const all = uniqueKeys([...t.header, ...Array<string>(widest - keys.length).fill('')], []);
  const value = o.types === 'detect' ? detectValue : (c: string): Value => c;
  const objects = fitted.rows.map((r) => {
    const obj: Record<string, Value> = {};
    r.forEach((c, i) => (obj[all[i]!] = value(c)));
    return obj;
  });
  notes.unshift(
    `${plural(t.body.length, 'row')} and ${plural(keys.length, 'column')}, read as ${delimiterName(t.delimiter)}-separated.`,
  );
  if (fitted.short) notes.push(`${plural(fitted.short, 'row')} had fewer cells than the header, so the missing values are empty.`);
  if (fitted.long) notes.push(`${plural(fitted.long, 'row')} had more cells than the header; the extra values are under keys named column_N.`);
  if (o.types === 'detect') notes.push('Empty cells became null. Numbers with a leading zero, and integers too long to store exactly, stayed text.');
  return { json: JSON.stringify(objects, null, 2), notes };
}
