import { describe, expect, it } from 'vitest';
import { fixMissing, missingReport } from './missing';

const g = {
  headers: ['name', 'city', 'age'],
  rows: [
    ['Asha', 'Pune', '31'],
    ['Ravi', '', '28'],
    ['', '', ''],
    ['Meera', 'Delhi', ''],
  ],
};

describe('missingReport', () => {
  it('counts blanks per column and per row', () => {
    const r = missingReport(g);
    expect(r.columns.map((c) => c.empty)).toEqual([1, 2, 2]);
    expect(r.cells).toBe(5);
    expect(r.rowsWithBlanks).toBe(3);
    expect(r.completeRows).toBe(1);
    expect(r.emptyRows).toBe(1);
  });

  it('lists the rows with blanks, numbered as in a spreadsheet', () => {
    const r = missingReport(g);
    // Row 1 is the header, so the second data row is row 3.
    expect(r.examples[0]).toEqual({ row: 3, blank: [1] });
    expect(r.examples).toHaveLength(3);
  });
});

describe('fixMissing', () => {
  it('drops rows with a blank in any column', () => {
    const r = fixMissing(g, { kind: 'drop', columns: [] });
    expect(r.grid.rows).toEqual([['Asha', 'Pune', '31']]);
    expect(r.changed).toBe(3);
  });

  it('drops rows with a blank in the chosen columns only', () => {
    const r = fixMissing(g, { kind: 'drop', columns: [2] });
    expect(r.grid.rows.map((row) => row[0])).toEqual(['Asha', 'Ravi']);
  });

  it('fills blanks with a value', () => {
    const r = fixMissing(g, { kind: 'fill', columns: [1], with: 'value', value: 'Unknown' });
    expect(r.grid.rows.map((row) => row[1])).toEqual(['Pune', 'Unknown', 'Unknown', 'Delhi']);
    expect(r.changed).toBe(2);
  });

  it('fills blanks with the value above', () => {
    const r = fixMissing(g, { kind: 'fill', columns: [1], with: 'above', value: '' });
    expect(r.grid.rows.map((row) => row[1])).toEqual(['Pune', 'Pune', 'Pune', 'Delhi']);
  });

  it('leaves a blank in the first row when there is nothing above', () => {
    const r = fixMissing({ headers: ['a'], rows: [[''], ['x']] }, { kind: 'fill', columns: [0], with: 'above', value: '' });
    expect(r.grid.rows).toEqual([[''], ['x']]);
    expect(r.changed).toBe(0);
  });

  it('does not change the grid it was given', () => {
    fixMissing(g, { kind: 'fill', columns: [], with: 'value', value: '0' });
    expect(g.rows[1]![1]).toBe('');
  });
});
