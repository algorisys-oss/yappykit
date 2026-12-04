import { describe, expect, it } from 'vitest';
import { mergeColumns, readHeader, splitColumn } from './columns';

describe('readHeader', () => {
  it('reads only the first row, with the detected delimiter', () => {
    expect(readHeader('first;last;age\nAnn;Lee;30')).toEqual({ delimiter: ';', header: ['first', 'last', 'age'] });
    expect(readHeader('"a,b",c\n1,2')).toEqual({ delimiter: ',', header: ['a,b', 'c'] });
    expect(readHeader('')).toEqual({ delimiter: ',', header: [] });
  });
});

describe('mergeColumns', () => {
  const csv = 'id,first,last\n1,Ann,Lee\n2,Bo,\n3,"Cy, Jr",Diaz';

  it('joins the chosen columns in the order given, where the first one was', () => {
    const r = mergeColumns(csv, { delimiter: 'auto', columns: [2, 1], separator: ', ', name: 'name', keep: false, skipEmpty: true });
    expect(r.text).toBe('id,name\n1,"Lee, Ann"\n2,Bo\n3,"Diaz, Cy, Jr"');
    expect(r.notes[0]).toBe('Merged last and first into name, in 3 rows.');
  });

  it('keeps empty cells when asked, so every value has its place', () => {
    const r = mergeColumns(csv, { delimiter: ',', columns: [1, 2], separator: ' ', name: 'name', keep: false, skipEmpty: false });
    expect(r.text.split('\n')[2]).toBe('2,Bo ');
  });

  it('can keep the originals, adding the merged column after the last of them', () => {
    const r = mergeColumns('a,b,c\n1,2,3', { delimiter: ',', columns: [0, 1], separator: '-', name: '', keep: true, skipEmpty: true });
    expect(r.text).toBe('a,b,a-b,c\n1,2,1-2,3');
  });

  it('needs two columns', () => {
    expect(() => mergeColumns(csv, { delimiter: ',', columns: [1], separator: ' ', name: 'x', keep: false, skipEmpty: true })).toThrow(/at least two/);
  });
});

describe('splitColumn', () => {
  const csv = 'id,name\n1,Ann Lee\n2,Mary Ann Smith\n3,Bo';

  it('splits into as many columns as the longest value needs', () => {
    const r = splitColumn(csv, { delimiter: 'auto', column: 1, separator: ' ', parts: 0, names: [], keep: false, trim: true });
    expect(r.text).toBe('id,name 1,name 2,name 3\n1,Ann,Lee,\n2,Mary,Ann,Smith\n3,Bo,,');
    expect(r.notes[0]).toBe('Split name into 3 columns, in 3 rows.');
    expect(r.notes.join(' ')).toMatch(/1 row had no space/);
  });

  it('puts the rest in the last column when the count is capped, and uses the names given', () => {
    const r = splitColumn(csv, { delimiter: ',', column: 1, separator: ' ', parts: 2, names: ['first', 'last'], keep: false, trim: true });
    expect(r.text.split('\n')[0]).toBe('id,first,last');
    expect(r.text.split('\n')[2]).toBe('2,Mary,Ann Smith');
    expect(r.notes.join(' ')).toMatch(/1 row had more parts/);
  });

  it('trims the pieces and can keep the original column', () => {
    const r = splitColumn('who\n"Lee, Ann"', { delimiter: ',', column: 0, separator: ',', parts: 0, names: [], keep: true, trim: true });
    expect(r.text).toBe('who,who 1,who 2\n"Lee, Ann",Lee,Ann');
  });

  it('needs a separator', () => {
    expect(() => splitColumn(csv, { delimiter: ',', column: 1, separator: '', parts: 0, names: [], keep: false, trim: true })).toThrow(/separator/);
  });
});
