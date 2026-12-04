import { describe, expect, it } from 'vitest';
import { alignRows, formatCsv } from './format';

describe('formatCsv', () => {
  const messy = 'id , name,city\n1,  Ann ,Oslo\n2,"Bo",\n3,Cy';

  it('trims cells, pads short rows and quotes only where needed', () => {
    const r = formatCsv(messy, { delimiter: 'auto', quote: 'needed', trim: true, pad: true });
    expect(r.text).toBe('id,name,city\n1,Ann,Oslo\n2,Bo,\n3,Cy,');
    expect(r.notes.join(' ')).toMatch(/4 rows and 3 columns/);
    expect(r.notes.join(' ')).toMatch(/Trimmed spaces from 3 cells/);
    expect(r.notes.join(' ')).toMatch(/Filled 1 short row/);
  });

  it('can quote every cell', () => {
    const r = formatCsv('a,b\n1,2', { delimiter: ',', quote: 'all', trim: false, pad: false });
    expect(r.text).toBe('"a","b"\n"1","2"');
  });

  it('keeps spaces when trimming is off', () => {
    expect(formatCsv('a, b', { delimiter: ',', quote: 'needed', trim: false, pad: false }).text).toBe('a, b');
  });

  it('leaves long rows whole and says so', () => {
    const r = formatCsv('a,b\n1,2,3', { delimiter: ',', quote: 'needed', trim: true, pad: true });
    expect(r.text).toBe('a,b\n1,2,3');
    expect(r.notes.join(' ')).toMatch(/1 row has more cells than the header/);
  });

  it('keeps the input line ending and drops blank lines', () => {
    expect(formatCsv('a,b\r\n\r\n1,2\r\n', { delimiter: ',', quote: 'needed', trim: true, pad: true }).text).toBe('a,b\r\n1,2');
  });
});

describe('alignRows', () => {
  it('pads each column to its widest cell', () => {
    expect(alignRows([['id', 'name'], ['1', 'Ann Lee'], ['22', 'Bo']], 100)).toEqual({
      text: 'id  name\n1   Ann Lee\n22  Bo',
      shown: 3,
    });
  });

  it('shows line breaks as a symbol and cuts long cells', () => {
    const r = alignRows([['a'], ['x\ny'], ['z'.repeat(50)]], 100);
    expect(r.text.split('\n')[1]).toBe('x↵y');
    expect(r.text.split('\n')[2]).toBe(`${'z'.repeat(39)}…`);
  });

  it('leaves no trailing spaces when the last cells are empty', () => {
    expect(alignRows([['a', 'b'], ['1', '']], 100).text).toBe('a  b\n1');
  });

  it('stops at the row limit', () => {
    expect(alignRows([['a'], ['1'], ['2']], 2)).toEqual({ text: 'a\n1', shown: 2 });
  });
});
