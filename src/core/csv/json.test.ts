import { describe, expect, it } from 'vitest';
import { csvToJson, detectValue } from './json';

describe('detectValue', () => {
  it('turns plain numbers and true/false into JSON types', () => {
    expect(detectValue('42')).toBe(42);
    expect(detectValue('-3.5')).toBe(-3.5);
    expect(detectValue('1e3')).toBe(1000);
    expect(detectValue('TRUE')).toBe(true);
    expect(detectValue('false')).toBe(false);
    expect(detectValue('')).toBe(null);
  });

  it('leaves values that would change meaning as text', () => {
    expect(detectValue('02139')).toBe('02139');
    expect(detectValue('12345678901234567890')).toBe('12345678901234567890');
    expect(detectValue('1,000')).toBe('1,000');
    expect(detectValue(' 7')).toBe(' 7');
    expect(detectValue('yes')).toBe('yes');
  });
});

describe('csvToJson', () => {
  const csv = 'id,name,active\n1,Ann,true\n2,"Lee, Bo",false\n';

  it('keeps every value as text by default', () => {
    const r = csvToJson(csv, { delimiter: 'auto', types: 'text' });
    expect(JSON.parse(r.json)).toEqual([
      { id: '1', name: 'Ann', active: 'true' },
      { id: '2', name: 'Lee, Bo', active: 'false' },
    ]);
    expect(r.notes[0]).toBe('2 rows and 3 columns, read as comma-separated.');
  });

  it('detects numbers and booleans when asked', () => {
    const r = csvToJson(csv, { delimiter: 'auto', types: 'detect' });
    expect(JSON.parse(r.json)[1]).toEqual({ id: 2, name: 'Lee, Bo', active: false });
  });

  it('indents with two spaces', () => {
    expect(csvToJson('a\n1', { delimiter: ',', types: 'text' }).json).toBe('[\n  {\n    "a": "1"\n  }\n]');
  });

  it('names empty and repeated headers, and says so', () => {
    const r = csvToJson('a,,a\n1,2,3', { delimiter: ',', types: 'text' });
    expect(JSON.parse(r.json)).toEqual([{ a: '1', column_2: '2', a_2: '3' }]);
    expect(r.notes.join(' ')).toMatch(/Column 2 had no name/);
    expect(r.notes.join(' ')).toMatch(/two columns called a/);
  });

  it('fills short rows and keeps the extra cells of long ones under their own key', () => {
    const r = csvToJson('a,b\n1\n1,2,3', { delimiter: ',', types: 'text' });
    expect(JSON.parse(r.json)).toEqual([
      { a: '1', b: '' },
      { a: '1', b: '2', column_3: '3' },
    ]);
    expect(r.notes.join(' ')).toMatch(/1 row had fewer cells/);
    expect(r.notes.join(' ')).toMatch(/1 row had more cells/);
  });

  it('gives an empty array for a header with no rows', () => {
    expect(csvToJson('a,b', { delimiter: ',', types: 'text' }).json).toBe('[]');
  });
});
