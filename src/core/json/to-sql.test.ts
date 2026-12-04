import { describe, it, expect } from 'vitest';
import { toInserts } from '../sql/insert';
import { columnTypes, createTable, jsonTable } from './to-sql';

const opts = { table: 'people', dialect: 'postgresql' as const, batchSize: 100, emptyAsNull: false, detectNumbers: false };

describe('JSON rows for SQL', () => {
  it('keeps nested objects as JSON text in one column by default', () => {
    const t = jsonTable('[{"id":1,"address":{"city":"Lima"}}]', { flatten: false });
    expect(t.columns).toEqual(['id', 'address']);
    expect(t.rows).toEqual([[1, '{"city":"Lima"}']]);
    expect(t.typed).toBe(true);
  });
  it('spreads nested objects into dot-path columns when asked', () => {
    const t = jsonTable('[{"id":1,"address":{"city":"Lima"}}]', { flatten: true });
    expect(t.columns).toEqual(['id', 'address_city']);
    expect(t.rows).toEqual([[1, 'Lima']]);
  });
  it('fills a missing key with NULL and keeps types through to the INSERT', () => {
    const t = jsonTable('[{"id":1,"ok":true},{"id":2,"name":"O\'Neil"}]', { flatten: false });
    expect(toInserts(t, opts).sql).toBe(
      'INSERT INTO "people" ("id", "ok", "name") VALUES\n  (1, TRUE, NULL),\n  (2, NULL, \'O\'\'Neil\');',
    );
  });
  it('writes dots in names as underscores, since a dotted name reads as schema.table', () => {
    const t = jsonTable('[{"a":{"b":1},"c.d":2,"a_b":3}]', { flatten: true });
    expect(t.columns).toEqual(['a_b', 'c_d', 'a_b_2']);
    expect(t.warnings).toEqual(['Two columns would both be called a_b; the second is called a_b_2.']);
  });
});

describe('column types', () => {
  it('infers the narrowest type that holds every value', () => {
    const t = jsonTable('[{"i":1,"f":1,"b":true,"s":"x","n":null},{"i":2,"f":2.5,"b":false,"s":3,"n":null}]', { flatten: false });
    expect(columnTypes(t)).toEqual(['integer', 'real', 'boolean', 'text', 'text']);
  });
  it('treats an integer too large for 64 bits as real', () => {
    expect(columnTypes(jsonTable('[{"x":1e20}]', { flatten: false }))).toEqual(['real']);
  });
});

describe('CREATE TABLE', () => {
  const t = jsonTable('[{"id":1,"price":2.5,"ok":true,"name":"Ann"}]', { flatten: false });
  it('writes each dialect’s own type names', () => {
    expect(createTable(t, 'items', 'postgresql')).toBe(
      'CREATE TABLE "items" (\n  "id" BIGINT,\n  "price" DOUBLE PRECISION,\n  "ok" BOOLEAN,\n  "name" TEXT\n);',
    );
    expect(createTable(t, 'items', 'mysql')).toBe(
      'CREATE TABLE `items` (\n  `id` BIGINT,\n  `price` DOUBLE,\n  `ok` BOOLEAN,\n  `name` TEXT\n);',
    );
    expect(createTable(t, 'items', 'sqlite')).toBe(
      'CREATE TABLE "items" (\n  "id" INTEGER,\n  "price" REAL,\n  "ok" INTEGER,\n  "name" TEXT\n);',
    );
    expect(createTable(t, 'items', 'sqlserver')).toBe(
      'CREATE TABLE [items] (\n  [id] BIGINT,\n  [price] FLOAT,\n  [ok] BIT,\n  [name] NVARCHAR(MAX)\n);',
    );
  });
});
