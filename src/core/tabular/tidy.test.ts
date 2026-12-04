import { describe, expect, it } from 'vitest';
import { headerName, tidyGrid, type TidyOptions } from './tidy';

const all: TidyOptions = {
  trim: true,
  collapseSpaces: true,
  dropEmptyRows: true,
  dropEmptyColumns: true,
  headers: 'snake',
};

const g = {
  headers: [' Customer Name ', 'Notes', 'E-mail Address', 'Customer Name'],
  rows: [
    ['  Asha   Rao ', '', 'a@x.com', 'x'],
    ['', ' ', '', ''],
    ['Ravi', '', ' r@x.com', 'y'],
  ],
};

describe('headerName', () => {
  it('converts to each style', () => {
    expect(headerName(' E-mail Address (work) ', 'snake')).toBe('e_mail_address_work');
    expect(headerName('E-mail Address', 'camel')).toBe('eMailAddress');
    expect(headerName('e_mail address', 'title')).toBe('E Mail Address');
    expect(headerName('  Order   ID ', 'keep')).toBe('Order ID');
    expect(headerName('Order ID', 'lower')).toBe('order id');
  });

  it('keeps accented letters', () => {
    expect(headerName('Prénom Client', 'snake')).toBe('prénom_client');
  });
});

describe('tidyGrid', () => {
  it('does every job at once and counts each', () => {
    const r = tidyGrid(g, all);
    expect(r.grid.headers).toEqual(['customer_name', 'e_mail_address', 'customer_name_2']);
    expect(r.grid.rows).toEqual([
      ['Asha Rao', 'a@x.com', 'x'],
      ['Ravi', 'r@x.com', 'y'],
    ]);
    expect(r.removedRows).toBe(1);
    expect(r.removedColumns).toEqual(['Notes']);
    expect(r.changedCells).toBe(2);
    expect(r.renamed).toEqual([
      { from: ' Customer Name ', to: 'customer_name' },
      { from: 'E-mail Address', to: 'e_mail_address' },
      { from: 'Customer Name', to: 'customer_name_2' },
    ]);
  });

  it('does only what it is asked', () => {
    const r = tidyGrid(g, { trim: false, collapseSpaces: false, dropEmptyRows: false, dropEmptyColumns: false, headers: 'keep' });
    expect(r.grid.rows).toHaveLength(3);
    expect(r.grid.headers).toEqual(['Customer Name', 'Notes', 'E-mail Address', 'Customer Name 2']);
    expect(r.changedCells).toBe(0);
  });

  it('judges a column empty on trimmed values', () => {
    const r = tidyGrid({ headers: ['a', 'b'], rows: [['1', ' ']] }, { ...all, trim: false, collapseSpaces: false });
    expect(r.removedColumns).toEqual(['b']);
  });

  it('names a header that cleans to nothing', () => {
    expect(tidyGrid({ headers: ['***'], rows: [['1']] }, all).grid.headers).toEqual(['column_1']);
  });
});
