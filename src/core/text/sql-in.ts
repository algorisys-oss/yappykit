/** A pasted list of values to a SQL IN (...) clause. */

export interface InClauseOptions {
  /** auto: numbers bare, anything else quoted; always: every value quoted. */
  quote?: 'auto' | 'always';
  dedupe?: boolean;
  /** Column name to put before IN. Needed to split a long list. */
  column?: string;
  /** Most values per IN list, joined with OR. Oracle refuses more than 1,000. */
  chunk?: number;
}

/** One value per line (a column pasted from a sheet), or a comma or tab list on one line. */
export function parseValues(text: string): string[] {
  const lines = text.split(/\r\n|\n|\r/).filter((l) => l.trim() !== '');
  const parts = lines.length === 1 ? lines[0]!.split(/[,\t]/) : lines.flatMap((l) => l.split('\t'));
  return parts.map((p) => p.trim()).filter((p) => p !== '');
}

// "007" is not the number 7 to whoever stored it, so leading zeros mean text.
const NUMBER = /^-?(0|[1-9]\d*)(\.\d+)?$/;

export function sqlInClause(text: string, opts: InClauseOptions = {}): string {
  let values = parseValues(text);
  if (opts.dedupe) values = [...new Set(values)];
  if (values.length === 0) return '';
  const bare = (opts.quote ?? 'auto') === 'auto' && values.every((v) => NUMBER.test(v));
  const literals = values.map((v) => (bare ? v : `'${v.replace(/'/g, "''")}'`));
  const col = opts.column?.trim();
  const list = (vs: string[]) => `${col ? `${col} ` : ''}IN (${vs.join(', ')})`;
  const size = opts.chunk ?? 0;
  if (!col || size <= 0 || literals.length <= size) return list(literals);
  const groups: string[] = [];
  for (let i = 0; i < literals.length; i += size) groups.push(list(literals.slice(i, i + size)));
  return `(${groups.join('\n OR ')})`;
}
