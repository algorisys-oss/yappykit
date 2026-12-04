import { describe, expect, it } from 'vitest';
import { gridCsv, gridFromText, isBlank, outName, toNumber } from './grid';

describe('gridFromText', () => {
  it('reads a comma file with a header row', () => {
    const g = gridFromText('name,age\nAsha,31\nRavi,28\n');
    expect(g.headers).toEqual(['name', 'age']);
    expect(g.rows).toEqual([['Asha', '31'], ['Ravi', '28']]);
    expect(g.delimiter).toBe(',');
  });

  it('detects semicolons and tabs', () => {
    expect(gridFromText('a;b\n1;2').rows).toEqual([['1', '2']]);
    expect(gridFromText('a\tb\n1\t2').delimiter).toBe('\t');
  });

  it('keeps duplicate header names as separate columns', () => {
    const g = gridFromText('Name,Name\nA,B');
    expect(g.headers).toEqual(['Name', 'Name']);
    expect(g.rows[0]).toEqual(['A', 'B']);
  });

  it('pads short rows and names the extra columns of long ones', () => {
    const g = gridFromText('a,b\n1\n1,2,3');
    expect(g.headers).toEqual(['a', 'b', 'Column 3']);
    expect(g.rows).toEqual([['1', '', ''], ['1', '2', '3']]);
  });

  it('names a blank header after its position', () => {
    expect(gridFromText('a,,c\n1,2,3').headers).toEqual(['a', 'Column 2', 'c']);
  });

  it('keeps a blank line in the middle as an empty row', () => {
    expect(gridFromText('a,b\n1,2\n\n3,4').rows).toEqual([['1', '2'], ['', ''], ['3', '4']]);
  });

  it('keeps leading zeros and quoted commas as text', () => {
    expect(gridFromText('zip,city\n"01234","Paris, FR"').rows).toEqual([['01234', 'Paris, FR']]);
  });

  it('returns no columns for empty text', () => {
    expect(gridFromText('').headers).toEqual([]);
  });
});

describe('gridCsv', () => {
  it('writes CRLF rows and quotes what needs it', () => {
    expect(gridCsv({ headers: ['a', 'b'], rows: [['1', 'x,y']] })).toBe('a,b\r\n1,"x,y"');
  });
});

describe('toNumber', () => {
  it('reads plain, signed, decimal and grouped numbers', () => {
    expect(toNumber('42')).toBe(42);
    expect(toNumber(' -3.5 ')).toBe(-3.5);
    expect(toNumber('1,234.5')).toBe(1234.5);
    expect(toNumber('.5')).toBe(0.5);
    expect(toNumber('1e3')).toBe(1000);
  });

  it('refuses text, blanks and badly grouped digits', () => {
    expect(toNumber('')).toBeNull();
    expect(toNumber('abc')).toBeNull();
    expect(toNumber('12,34')).toBeNull();
    expect(toNumber('1.2.3')).toBeNull();
  });
});

describe('isBlank and outName', () => {
  it('treats spaces as blank', () => {
    expect(isBlank('  ')).toBe(true);
    expect(isBlank('0')).toBe(false);
  });

  it('names the output after the input', () => {
    expect(outName('sales.csv', 'sorted')).toBe('sales-sorted.csv');
    expect(outName('Q1 report.xlsx', 'cleaned')).toBe('Q1 report-cleaned.csv');
    expect(outName('', 'sorted')).toBe('data-sorted.csv');
  });
});
