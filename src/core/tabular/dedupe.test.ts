import { describe, expect, it } from 'vitest';
import { findDuplicates } from './dedupe';

const g = {
  headers: ['email', 'name'],
  rows: [
    ['a@x.com', 'Asha'],
    ['b@x.com', 'Ravi'],
    ['a@x.com', 'Asha'],
    ['A@x.com ', 'Asha K'],
    ['b@x.com', 'Ravi'],
  ],
};

describe('findDuplicates', () => {
  it('matches whole rows exactly and keeps the first', () => {
    const r = findDuplicates(g, { columns: [], ignoreCase: false, trim: false });
    expect(r.removed).toBe(2);
    expect(r.grid.rows).toHaveLength(3);
    expect(r.groups[0]).toEqual({ rows: [2, 4], values: ['a@x.com', 'Asha'] });
  });

  it('matches on chosen key columns', () => {
    const r = findDuplicates(g, { columns: [0], ignoreCase: true, trim: true });
    expect(r.removed).toBe(3);
    expect(r.grid.rows.map((row) => row[1])).toEqual(['Asha', 'Ravi']);
    // Spreadsheet row numbers: header is row 1.
    expect(r.groups[0]!.rows).toEqual([2, 4, 5]);
  });

  it('is case-sensitive unless told otherwise', () => {
    expect(findDuplicates(g, { columns: [0], ignoreCase: false, trim: true }).removed).toBe(2);
  });

  it('finds nothing in a clean table', () => {
    const r = findDuplicates({ headers: ['a'], rows: [['1'], ['2']] }, { columns: [], ignoreCase: false, trim: false });
    expect(r.removed).toBe(0);
    expect(r.groups).toEqual([]);
  });

  it('does not confuse values that contain the separator', () => {
    const r = findDuplicates(
      { headers: ['a', 'b'], rows: [['x,y', 'z'], ['x', 'y,z']] },
      { columns: [], ignoreCase: false, trim: false },
    );
    expect(r.removed).toBe(0);
  });
});
