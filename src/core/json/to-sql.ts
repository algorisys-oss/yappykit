/**
 * JSON records as a table for the SQL INSERT writer in ../sql/insert, plus a
 * CREATE TABLE whose column types come from the values themselves.
 *
 * JSON already says what each value is (number, true or false, text, null),
 * which CSV cannot, so the INSERTs keep those types and the column types can
 * be inferred rather than guessed from text.
 */
import { quoteIdent, type Cell, type Dialect, type Table } from '../sql/insert';
import { flattenRecord, parseJsonInput, recordsFrom } from './to-csv';

export interface JsonTableOptions {
  /** Spread nested objects into columns (address_city) instead of one JSON text column. */
  flatten: boolean;
}

/**
 * quoteIdent reads a dot as schema.table, so "address.city" would become
 * "address"."city". Dots become underscores, and a name that then clashes
 * gets a number.
 */
function sqlNames(raw: string[], warnings: string[]): string[] {
  const seen = new Set<string>();
  return raw.map((r) => {
    let name = r.replace(/\./g, '_');
    if (seen.has(name)) {
      let n = 2;
      while (seen.has(`${name}_${n}`)) n++;
      warnings.push(`Two columns would both be called ${name}; the second is called ${name}_${n}.`);
      name = `${name}_${n}`;
    }
    seen.add(name);
    return name;
  });
}

export function jsonTable(text: string, options: JsonTableOptions): Table {
  const records = recordsFrom(parseJsonInput(text.trim()));
  const warnings: string[] = [];
  const clashes = new Set<string>();
  const flat = records.map((r) => {
    if (!options.flatten) {
      const values: Record<string, Cell> = {};
      for (const [k, v] of Object.entries(r)) {
        values[k] = v === null || v === undefined ? null : typeof v === 'object' ? JSON.stringify(v) : (v as Cell);
      }
      return values;
    }
    const f = flattenRecord(r);
    for (const c of f.clashes) clashes.add(c);
    return f.values;
  });
  for (const c of clashes) warnings.push(`Two fields both become the column ${c}; the first one is kept.`);

  const keys: string[] = [];
  const seen = new Set<string>();
  for (const row of flat) {
    for (const k of Object.keys(row)) {
      if (seen.has(k)) continue;
      seen.add(k);
      keys.push(k);
    }
  }
  return {
    columns: sqlNames(keys, warnings),
    rows: flat.map((row) => keys.map((k) => row[k] ?? null)),
    typed: true,
    warnings,
  };
}

export type ColumnType = 'integer' | 'real' | 'boolean' | 'text';

const RANK: Record<ColumnType, number> = { boolean: 0, integer: 1, real: 2, text: 3 };

/** The narrowest type that holds every value in each column. A column of only nulls is text. */
export function columnTypes(t: Table): ColumnType[] {
  return t.columns.map((_, i) => {
    let type: ColumnType | null = null;
    for (const row of t.rows) {
      const v = row[i];
      if (v === null || v === undefined) continue;
      const here: ColumnType =
        typeof v === 'boolean'
          ? 'boolean'
          : typeof v === 'number'
            ? Number.isSafeInteger(v) ? 'integer' : 'real'
            : 'text';
      if (type === null) type = here;
      // true and 1 in one column have no common type short of text.
      else if (type !== here) type = type === 'boolean' || here === 'boolean' ? 'text' : RANK[here] > RANK[type] ? here : type;
    }
    return type ?? 'text';
  });
}

const TYPE_NAMES: Record<Dialect, Record<ColumnType, string>> = {
  postgresql: { integer: 'BIGINT', real: 'DOUBLE PRECISION', boolean: 'BOOLEAN', text: 'TEXT' },
  mysql: { integer: 'BIGINT', real: 'DOUBLE', boolean: 'BOOLEAN', text: 'TEXT' },
  sqlite: { integer: 'INTEGER', real: 'REAL', boolean: 'INTEGER', text: 'TEXT' },
  sqlserver: { integer: 'BIGINT', real: 'FLOAT', boolean: 'BIT', text: 'NVARCHAR(MAX)' },
};

/** `types` overrides the inferred ones, for a caller that knows them (a schema). */
export function createTable(t: Table, table: string, dialect: Dialect, types: ColumnType[] = columnTypes(t)): string {
  const lines = t.columns.map((c, i) => `  ${quoteIdent(c, dialect)} ${TYPE_NAMES[dialect][types[i]!]}`);
  return `CREATE TABLE ${quoteIdent(table.trim(), dialect)} (\n${lines.join(',\n')}\n);`;
}
