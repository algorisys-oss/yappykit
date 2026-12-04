import { describe, it, expect } from 'vitest';
import { readRows, toInserts, quoteIdent, quoteValue, InputError, MAX_INPUT_CHARS } from './insert';

const csv = 'id,name,city\n1,O\'Brien,Dublin\n2,,Zürich\n';
const opts = { table: 'people', batchSize: 100, emptyAsNull: true, detectNumbers: true };

describe('readRows', () => {
  it('refuses input past the cap with a message, instead of stalling the page', () => {
    const big = 'a,b\n' + '1,2\n'.repeat(Math.ceil(MAX_INPUT_CHARS / 4) + 1);
    expect(() => readRows(big, 'csv')).toThrow(InputError);
    expect(() => readRows(big, 'csv')).toThrow(/5 MB/);
    expect(() => readRows('a,b\n1,2', 'csv')).not.toThrow();
  });

  it('reads CSV with a header row', () => {
    expect(readRows(csv, 'auto')).toEqual({
      columns: ['id', 'name', 'city'],
      rows: [
        ['1', "O'Brien", 'Dublin'],
        ['2', '', 'Zürich'],
      ],
      typed: false,
      warnings: [],
    });
  });

  it('detects semicolons and tabs', () => {
    expect(readRows('a;b\n1;2', 'auto').columns).toEqual(['a', 'b']);
    expect(readRows('a\tb\n1\t2,5', 'auto').rows).toEqual([['1', '2,5']]);
  });

  it('reads JSON objects, keeping their types and every key in first-seen order', () => {
    const t = readRows('[{"a":1,"b":"x"},{"b":null,"c":true,"d":{"k":[1]}}]', 'auto');
    expect(t.columns).toEqual(['a', 'b', 'c', 'd']);
    expect(t.rows).toEqual([
      [1, 'x', null, null],
      [null, null, true, '{"k":[1]}'],
    ]);
    expect(t.typed).toBe(true);
  });

  it('reads a single JSON object as one row', () => {
    expect(readRows('{"a":1}', 'json').rows).toEqual([[1]]);
  });

  it('names blank and repeated headers instead of writing invalid SQL', () => {
    const t = readRows('id,,id\n1,2,3', 'csv');
    expect(t.columns).toEqual(['id', 'column_2', 'id_2']);
    expect(t.warnings).toHaveLength(2);
  });

  it('pads short rows and drops cells past the last column, saying so', () => {
    const t = readRows('a,b\n1\n1,2,3', 'csv');
    expect(t.rows).toEqual([
      ['1', ''],
      ['1', '2'],
    ]);
    expect(t.warnings.join(' ')).toMatch(/1 row had more cells than there are columns/);
  });

  it('explains input it cannot use', () => {
    expect(() => readRows('', 'auto')).toThrow(InputError);
    expect(() => readRows('a,b', 'csv')).toThrow(/no rows/);
    expect(() => readRows('[1,2]', 'json')).toThrow(/objects/);
    expect(() => readRows('{bad', 'json')).toThrow(/not valid JSON/);
  });
});

describe('quoting', () => {
  it('quotes names the way each database expects, doubling the closing quote', () => {
    expect(quoteIdent('my "col"', 'postgresql')).toBe('"my ""col"""');
    expect(quoteIdent('a`b', 'mysql')).toBe('`a``b`');
    expect(quoteIdent('a]b', 'sqlserver')).toBe('[a]]b]');
    expect(quoteIdent('sales.orders', 'sqlite')).toBe('"sales"."orders"');
  });

  it('escapes strings per dialect: MySQL treats backslash as an escape, the others do not', () => {
    expect(quoteValue("it's C:\\x", 'postgresql')).toBe("'it''s C:\\x'");
    expect(quoteValue("it's C:\\x", 'mysql')).toBe("'it''s C:\\\\x'");
    expect(quoteValue("it's C:\\x", 'sqlite')).toBe("'it''s C:\\x'");
  });

  it('marks non-ASCII text as Unicode for SQL Server, which would otherwise lose it', () => {
    expect(quoteValue('Zürich', 'sqlserver')).toBe("N'Zürich'");
    expect(quoteValue('Dublin', 'sqlserver')).toBe("'Dublin'");
  });

  it('writes booleans as each database can read them', () => {
    expect(quoteValue(true, 'postgresql')).toBe('TRUE');
    expect(quoteValue(false, 'mysql')).toBe('FALSE');
    expect(quoteValue(true, 'sqlite')).toBe('1');
    expect(quoteValue(false, 'sqlserver')).toBe('0');
    expect(quoteValue(null, 'sqlserver')).toBe('NULL');
    expect(quoteValue(1.5, 'sqlserver')).toBe('1.5');
  });
});

describe('toInserts', () => {
  it('writes the worked example for PostgreSQL', () => {
    expect(toInserts(readRows(csv, 'auto'), { ...opts, dialect: 'postgresql' }).sql).toBe(
      [
        'INSERT INTO "people" ("id", "name", "city") VALUES',
        "  (1, 'O''Brien', 'Dublin'),",
        "  (2, NULL, 'Zürich');",
      ].join('\n'),
    );
  });

  it('writes the worked example for SQL Server', () => {
    expect(toInserts(readRows(csv, 'auto'), { ...opts, dialect: 'sqlserver' }).sql).toBe(
      [
        'INSERT INTO [people] ([id], [name], [city]) VALUES',
        "  (1, 'O''Brien', 'Dublin'),",
        "  (2, NULL, N'Zürich');",
      ].join('\n'),
    );
  });

  it('keeps numbers with leading zeros as text, so a postcode keeps its zero', () => {
    const t = readRows('zip,n,big,neg\n01234,0,1e3,-2.5', 'csv');
    expect(toInserts(t, { ...opts, dialect: 'mysql' }).sql).toBe(
      'INSERT INTO `people` (`zip`, `n`, `big`, `neg`) VALUES\n  (\'01234\', 0, 1e3, -2.5);',
    );
  });

  it('quotes everything when number detection is off, and keeps empty text when NULL is off', () => {
    const t = readRows('a,b\n1,', 'csv');
    expect(toInserts(t, { ...opts, dialect: 'sqlite', detectNumbers: false, emptyAsNull: false }).sql).toBe(
      'INSERT INTO "people" ("a", "b") VALUES\n  (\'1\', \'\');',
    );
  });

  it('leaves JSON types alone: a JSON string "42" stays a string', () => {
    const t = readRows('[{"a":"42","b":42,"c":""}]', 'json');
    expect(toInserts(t, { ...opts, dialect: 'postgresql' }).sql).toBe(
      'INSERT INTO "people" ("a", "b", "c") VALUES\n  (\'42\', 42, \'\');',
    );
  });

  it('splits rows into batches', () => {
    const t = readRows('a\n1\n2\n3', 'csv');
    expect(toInserts(t, { ...opts, dialect: 'postgresql', batchSize: 2 }).sql).toBe(
      ['INSERT INTO "people" ("a") VALUES', '  (1),', '  (2);', '', 'INSERT INTO "people" ("a") VALUES', '  (3);'].join('\n'),
    );
  });

  it('holds SQL Server to its 1,000-row limit per INSERT', () => {
    const t = readRows('a\n' + Array.from({ length: 1001 }, (_, i) => i).join('\n'), 'csv');
    const out = toInserts(t, { ...opts, dialect: 'sqlserver', batchSize: 5000 });
    expect(out.sql.match(/INSERT INTO/g)).toHaveLength(2);
    expect(out.notes.join(' ')).toMatch(/1,000/);
  });

  it('refuses an empty table name', () => {
    expect(() => toInserts(readRows(csv, 'auto'), { ...opts, table: '  ', dialect: 'mysql' })).toThrow(/table name/);
  });
});
