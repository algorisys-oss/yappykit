import { describe, expect, it } from 'vitest';
import { compareValues, filterGrid, matches, sortGrid } from './sort-filter';

const g = {
  headers: ['item', 'qty', 'date'],
  rows: [
    ['Pen', '10', '2024-02-01'],
    ['apple', '2', '2024-01-05'],
    ['Book', '100', ''],
    ['Cup', '', '2023-12-31'],
  ],
};

describe('compareValues', () => {
  it('compares numbers as numbers', () => {
    expect(compareValues('10', '9')).toBeGreaterThan(0);
    expect(compareValues('1,000', '999')).toBeGreaterThan(0);
  });

  it('compares text ignoring case, with digits in natural order', () => {
    expect(compareValues('apple', 'Book')).toBeLessThan(0);
    expect(compareValues('item 2', 'item 10')).toBeLessThan(0);
  });
});

describe('sortGrid', () => {
  it('sorts numbers ascending, blanks last', () => {
    const r = sortGrid(g, [{ column: 1, desc: false }]);
    expect(r.rows.map((row) => row[0])).toEqual(['apple', 'Pen', 'Book', 'Cup']);
  });

  it('keeps blanks last when descending too', () => {
    const r = sortGrid(g, [{ column: 1, desc: true }]);
    expect(r.rows.map((row) => row[0])).toEqual(['Book', 'Pen', 'apple', 'Cup']);
  });

  it('uses the second key to break ties, and is stable', () => {
    const t = { headers: ['k', 'v'], rows: [['b', '2'], ['a', '1'], ['b', '1'], ['a', '1']] };
    const r = sortGrid(t, [{ column: 0, desc: false }, { column: 1, desc: true }]);
    expect(r.rows).toEqual([['a', '1'], ['a', '1'], ['b', '2'], ['b', '1']]);
  });

  it('sorts ISO dates in date order', () => {
    const r = sortGrid(g, [{ column: 2, desc: false }]);
    expect(r.rows.map((row) => row[0])).toEqual(['Cup', 'apple', 'Pen', 'Book']);
  });
});

describe('matches', () => {
  it('handles text conditions without regard to case', () => {
    expect(matches('Pune', 'contains', 'un')).toBe(true);
    expect(matches('Pune', 'equals', 'pune')).toBe(true);
    expect(matches('Pune', 'not-equals', 'pune')).toBe(false);
    expect(matches('Pune', 'starts', 'PU')).toBe(true);
    expect(matches('Pune', 'ends', 'ne')).toBe(true);
    expect(matches('Pune', 'not-contains', 'x')).toBe(true);
  });

  it('compares numbers when both sides are numbers', () => {
    expect(matches('100', 'gt', '20')).toBe(true);
    expect(matches('5', 'lte', '5')).toBe(true);
    expect(matches('abc', 'gt', '1')).toBe(false);
  });

  it('compares ISO dates by date', () => {
    expect(matches('2024-02-01', 'gt', '2024-01-31')).toBe(true);
  });

  it('checks emptiness', () => {
    expect(matches(' ', 'empty', '')).toBe(true);
    expect(matches('x', 'not-empty', '')).toBe(true);
  });
});

describe('filterGrid', () => {
  it('keeps rows that meet every condition', () => {
    const r = filterGrid(g, [
      { column: 1, op: 'gte', value: '10' },
      { column: 2, op: 'not-empty', value: '' },
    ], 'all');
    expect(r.rows.map((row) => row[0])).toEqual(['Pen']);
  });

  it('keeps rows that meet any condition', () => {
    const r = filterGrid(g, [
      { column: 0, op: 'equals', value: 'cup' },
      { column: 1, op: 'gt', value: '50' },
    ], 'any');
    expect(r.rows.map((row) => row[0])).toEqual(['Book', 'Cup']);
  });

  it('keeps every row when there are no conditions', () => {
    expect(filterGrid(g, [], 'all').rows).toHaveLength(4);
  });
});
