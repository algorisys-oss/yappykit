import { describe, it, expect } from 'vitest';
import { mockRecords, parseSchema } from './mock-json';
import { formatRecords, MOCK_PRESETS } from './mock-data';

const fields = parseSchema('id: id\nname: fullName\nscore: float(0, 5, 1)\nactive: bool');
const records = [
  { id: 1, name: "Ann O'Neil", score: 4.5, active: true },
  { id: 2, name: 'Bo, Chen', score: 3, active: false },
];

describe('mock data as JSON, CSV or SQL', () => {
  it('writes JSON with two-space indents', () => {
    expect(formatRecords(fields, records.slice(0, 1), { format: 'json' })).toBe(
      '[\n  {\n    "id": 1,\n    "name": "Ann O\'Neil",\n    "score": 4.5,\n    "active": true\n  }\n]',
    );
  });
  it('writes CSV with a header in schema order, quoting where needed', () => {
    expect(formatRecords(fields, records, { format: 'csv' })).toBe(
      'id,name,score,active\r\n1,Ann O\'Neil,4.5,true\r\n2,"Bo, Chen",3,false',
    );
  });
  it('writes a CREATE TABLE and INSERTs with typed columns', () => {
    expect(formatRecords(fields, records, { format: 'sql', table: 'people', dialect: 'postgresql' })).toBe(
      'CREATE TABLE "people" (\n  "id" BIGINT,\n  "name" TEXT,\n  "score" DOUBLE PRECISION,\n  "active" BOOLEAN\n);\n\n' +
        'INSERT INTO "people" ("id", "name", "score", "active") VALUES\n  (1, \'Ann O\'\'Neil\', 4.5, TRUE),\n  (2, \'Bo, Chen\', 3, FALSE);',
    );
  });
  it('types a float column as real even when a value happens to be whole', () => {
    const sql = formatRecords(fields, [records[1]!], { format: 'sql', table: 't', dialect: 'sqlite' });
    expect(sql).toContain('"score" REAL');
  });
  it('splits INSERTs into batches of 500 rows', () => {
    const many = mockRecords(parseSchema('id: id'), 1001);
    const sql = formatRecords(parseSchema('id: id'), many, { format: 'sql', table: 't', dialect: 'mysql' });
    expect(sql.match(/INSERT INTO/g)).toHaveLength(3);
  });
});

describe('presets', () => {
  it('each parses and makes records', () => {
    for (const p of MOCK_PRESETS) {
      const f = parseSchema(p.schema);
      expect(f.length).toBeGreaterThan(3);
      expect(mockRecords(f, 3)).toHaveLength(3);
    }
  });
});
