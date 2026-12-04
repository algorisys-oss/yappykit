import { describe, expect, it } from 'vitest';
import {
  CsvInputError,
  MAX_INPUT_CHARS,
  checkSize,
  detectDelimiter,
  fitRows,
  outName,
  parseCsv,
  readTable,
  writeCsv,
} from './csv';

describe('parseCsv', () => {
  it('splits rows and cells', () => {
    expect(parseCsv('a,b\n1,2\n', ',').rows).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ]);
  });

  it('keeps a quoted delimiter, doubled quote and line break as data', () => {
    const p = parseCsv('name,note\n"Lee, Ann","said ""hi""\nthen left"\n', ',');
    expect(p.rows[1]).toEqual(['Lee, Ann', 'said "hi"\nthen left']);
  });

  it('records the line each row starts on, counting line breaks inside quotes', () => {
    const p = parseCsv('a,b\n"x\ny",1\nz,2', ',');
    expect(p.lines).toEqual([1, 2, 4]);
  });

  it('reads CRLF and notes it as the line ending', () => {
    const p = parseCsv('a,b\r\n1,2\r\n', ',');
    expect(p.rows).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ]);
    expect(p.eol).toBe('\r\n');
    expect(parseCsv('a\n1', ',').eol).toBe('\n');
  });

  it('keeps a blank line as a one-empty-cell row, so row numbers match a spreadsheet', () => {
    const p = parseCsv('a\n\nb\n', ',');
    expect(p.rows).toEqual([['a'], [''], ['b']]);
  });

  it('strips a byte order mark', () => {
    expect(parseCsv('﻿a,b', ',').rows[0]).toEqual(['a', 'b']);
  });

  it('reports a quote that never closes, with the row and line it opened on', () => {
    const p = parseCsv('a,b\n1,2\n3,"open\n4,5\n', ',');
    expect(p.unclosed).toEqual({ row: 3, line: 3 });
  });

  it('keeps a stray quote as text and reports where it is', () => {
    const p = parseCsv('a,b\n5" disk,2\n"x"y,3', ',');
    expect(p.rows[1]).toEqual(['5" disk', '2']);
    expect(p.rows[2]).toEqual(['xy', '3']);
    expect(p.stray).toEqual([
      { row: 2, line: 2, column: 1 },
      { row: 3, line: 3, column: 1 },
    ]);
  });

  it('splits on pipe and tab', () => {
    expect(parseCsv('a|b', '|').rows[0]).toEqual(['a', 'b']);
    expect(parseCsv('a\tb', '\t').rows[0]).toEqual(['a', 'b']);
  });
});

describe('detectDelimiter', () => {
  it('picks the delimiter that gives every row the same column count', () => {
    expect(detectDelimiter('a,b,c\n1,2,3')).toBe(',');
    expect(detectDelimiter('a;b;c\n1,5;2;3')).toBe(';');
    expect(detectDelimiter('a\tb\n1\t2')).toBe('\t');
    expect(detectDelimiter('id|name\n1|Ann, Lee')).toBe('|');
  });

  it('ignores delimiters inside quotes', () => {
    expect(detectDelimiter('a;b\n"1,2,3";4\n"5,6";7')).toBe(';');
  });

  it('falls back to comma for one column', () => {
    expect(detectDelimiter('just\nwords')).toBe(',');
  });
});

describe('writeCsv', () => {
  it('quotes only cells that need it', () => {
    expect(writeCsv([['a', 'b,c', 'say "hi"', 'two\nlines', ' pad ']], { delimiter: ',' })).toBe(
      'a,"b,c","say ""hi""","two\nlines", pad ',
    );
  });

  it('quotes a semicolon only when it is the delimiter', () => {
    expect(writeCsv([['a;b', 'c,d']], { delimiter: ';' })).toBe('"a;b";c,d');
  });

  it('can quote every cell and use CRLF', () => {
    expect(writeCsv([['a', 'b'], ['1', '']], { delimiter: ',', quoteAll: true, eol: '\r\n' })).toBe('"a","b"\r\n"1",""');
  });

  it('round-trips through parseCsv', () => {
    const rows = [
      ['h1', 'h2'],
      ['x "y"', 'a,b\nc'],
    ];
    expect(parseCsv(writeCsv(rows, { delimiter: ',' }), ',').rows).toEqual(rows);
  });
});

describe('fitRows', () => {
  it('pads short rows and counts long ones without dropping their cells', () => {
    const r = fitRows(
      [
        ['a', 'b', 'c'],
        ['1'],
        ['1', '2', '3', '4'],
      ],
      3,
    );
    expect(r.rows).toEqual([
      ['a', 'b', 'c'],
      ['1', '', ''],
      ['1', '2', '3', '4'],
    ]);
    expect(r.short).toBe(1);
    expect(r.long).toBe(1);
  });
});

describe('readTable', () => {
  it('detects the delimiter, drops blank lines and returns the header', () => {
    const t = readTable('a;b\n\n1;2\n', 'auto');
    expect(t.delimiter).toBe(';');
    expect(t.header).toEqual(['a', 'b']);
    expect(t.body).toEqual([['1', '2']]);
    expect(t.eol).toBe('\n');
  });

  it('refuses an unclosed quote rather than guess', () => {
    expect(() => readTable('a,b\n"x,1\n2,3', 'auto')).toThrow(/Row 2 \(line 2\).*never closed/);
  });

  it('refuses empty input', () => {
    expect(() => readTable('  \n', 'auto')).toThrow(CsvInputError);
  });
});

describe('checkSize', () => {
  it('passes up to the cap and refuses past it with the size', () => {
    expect(() => checkSize('x'.repeat(MAX_INPUT_CHARS))).not.toThrow();
    expect(() => checkSize('x'.repeat(MAX_INPUT_CHARS + 1))).toThrow(/5\.0 MB/);
  });
});

describe('outName', () => {
  it('keeps the stem and swaps the extension', () => {
    expect(outName('sales.csv', 'json')).toBe('sales.json');
    expect(outName('sales.tsv', 'csv', '-fixed')).toBe('sales-fixed.csv');
    expect(outName('', 'csv')).toBe('data.csv');
  });
});
