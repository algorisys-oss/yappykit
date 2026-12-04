/**
 * Mock records (from ./mock-json) written out as JSON, CSV or SQL, plus a few
 * ready schemas so a visitor can start from "users" rather than a blank box.
 *
 * SQL comes with a CREATE TABLE whose column types follow the schema, not the
 * values drawn: a float(0, 5) column that happened to draw only whole numbers
 * is still a decimal column.
 */
import { toCsvText } from '../tabular/convert';
import { toInserts, type Cell, type Dialect } from '../sql/insert';
import { createTable, type ColumnType } from '../json/to-sql';
import type { MockField } from './mock-json';

export type MockFormat = 'json' | 'csv' | 'sql';

export const MOCK_PRESETS = [
  {
    id: 'users',
    label: 'Users',
    schema: [
      'id: id',
      'first_name: firstName',
      'last_name: lastName',
      'email: email',
      'city: city',
      'country: country',
      'signed_up: date(2023-01-01, 2025-12-31)',
      'active: bool',
    ].join('\n'),
  },
  {
    id: 'orders',
    label: 'Orders',
    schema: [
      'order_id: id',
      'customer: fullName',
      'email: email',
      'total: float(5, 500, 2)',
      'items: int(1, 8)',
      'status: pick(pending, paid, shipped, refunded)',
      'ordered_at: datetime',
    ].join('\n'),
  },
  {
    id: 'products',
    label: 'Products',
    schema: [
      'id: id',
      'sku: uuid',
      'name: word',
      'category: pick(books, garden, kitchen, toys)',
      'price: float(1, 200, 2)',
      'stock: int(0, 500)',
      'colour: color',
    ].join('\n'),
  },
] as const;

/** Rows per INSERT: small enough for every dialect's limits, SQL Server's 1,000 included. */
const BATCH = 500;

function sqlType(f: MockField): ColumnType {
  if (f.type === 'id' || f.type === 'int') return 'integer';
  if (f.type === 'float') return 'real';
  if (f.type === 'bool') return 'boolean';
  return 'text';
}

export interface MockFormatOptions {
  format: MockFormat;
  table?: string;
  dialect?: Dialect;
}

export function formatRecords(
  fields: MockField[],
  records: Record<string, string | number | boolean>[],
  options: MockFormatOptions,
): string {
  if (options.format === 'json') return JSON.stringify(records, null, 2);
  const columns = fields.map((f) => f.name);
  if (options.format === 'csv') {
    return toCsvText([columns, ...records.map((r) => columns.map((c) => String(r[c] ?? '')))]);
  }
  const dialect = options.dialect ?? 'postgresql';
  const table = options.table?.trim() || 'mock_data';
  const t = { columns, rows: records.map((r) => columns.map((c): Cell => r[c] ?? null)), typed: true, warnings: [] };
  const create = createTable(t, table, dialect, fields.map(sqlType));
  const { sql } = toInserts(t, { table, dialect, batchSize: BATCH, emptyAsNull: false, detectNumbers: false });
  return `${create}\n\n${sql}`;
}
