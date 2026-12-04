import { describe, expect, it } from 'vitest';
import { profileColumn, profileGrid } from './profile';

describe('profileColumn', () => {
  it('profiles a whole-number column', () => {
    const p = profileColumn('qty', ['3', '5', '', '5', '10']);
    expect(p.type).toBe('integer');
    expect(p.filled).toBe(4);
    expect(p.empty).toBe(1);
    expect(p.distinct).toBe(3);
    expect(p.min).toBe(3);
    expect(p.max).toBe(10);
    expect(p.mean).toBe(5.75);
    expect(p.sum).toBe(23);
    expect(p.top[0]).toEqual({ value: '5', count: 2 });
  });

  it('calls decimals a number', () => {
    expect(profileColumn('p', ['1.5', '2']).type).toBe('number');
  });

  it('calls a mostly numeric column mixed and shows the odd ones out', () => {
    const p = profileColumn('price', ['1', '2', '3', '4', 'n/a']);
    expect(p.type).toBe('mixed');
    expect(p.odd).toEqual(['n/a']);
    expect(p.min).toBe(1);
    expect(p.max).toBe(4);
  });

  it('recognises ISO dates and reports the earliest and latest', () => {
    const p = profileColumn('d', ['2024-03-01', '2023-12-31', '2024-01-15']);
    expect(p.type).toBe('date');
    expect(p.earliest).toBe('2023-12-31');
    expect(p.latest).toBe('2024-03-01');
  });

  it('recognises yes/no columns', () => {
    expect(profileColumn('b', ['yes', 'No', 'YES']).type).toBe('boolean');
  });

  it('calls everything else text, and an all-blank column empty', () => {
    expect(profileColumn('c', ['Pune', 'Delhi']).type).toBe('text');
    expect(profileColumn('c', ['', ' ']).type).toBe('empty');
  });

  it('orders top values by count, then by first appearance', () => {
    const p = profileColumn('c', ['b', 'a', 'a', 'b', 'c']);
    expect(p.top.map((t) => t.value)).toEqual(['b', 'a', 'c']);
  });

  it('keeps five top values at most', () => {
    expect(profileColumn('c', ['1', '2', '3', '4', '5', '6', '7']).top).toHaveLength(5);
  });
});

describe('profileGrid', () => {
  it('profiles each column by position', () => {
    const r = profileGrid({ headers: ['a', 'a'], rows: [['1', 'x'], ['2', '']] });
    expect(r.rows).toBe(2);
    expect(r.columns.map((c) => c.type)).toEqual(['integer', 'text']);
    expect(r.columns[1]!.empty).toBe(1);
  });
});
