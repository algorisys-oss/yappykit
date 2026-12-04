import { describe, expect, it } from 'vitest';
import { convertDelimiter } from './convert';

describe('convertDelimiter', () => {
  it('turns CSV into TSV', () => {
    const r = convertDelimiter('a,b\n1,"x, y"\n', { from: 'auto', to: '\t' });
    expect(r.text).toBe('a\tb\n1\tx, y');
    expect(r.from).toBe(',');
    expect(r.notes[0]).toBe('2 rows, read as comma-separated and written as tab-separated.');
  });

  it('turns TSV into CSV, quoting a cell that holds a comma', () => {
    expect(convertDelimiter('a\tb\nLee, Ann\t2', { from: '\t', to: ',' }).text).toBe('a,b\n"Lee, Ann",2');
  });

  it('turns semicolons into pipes and keeps CRLF line endings', () => {
    expect(convertDelimiter('a;b\r\n1,5;2\r\n', { from: 'auto', to: '|' }).text).toBe('a|b\r\n1,5|2');
  });

  it('quotes cells that hold the new delimiter, a quote or a line break, and counts them', () => {
    const r = convertDelimiter('a,b\n"x\ty",2\n"say ""hi""",3', { from: ',', to: '\t' });
    expect(r.text).toBe('a\tb\n"x\ty"\t2\n"say ""hi"""\t3');
    expect(r.notes.join(' ')).toMatch(/2 cells hold a tab, a quote mark or a line break/);
  });

  it('keeps blank lines out and keeps ragged rows as they are', () => {
    expect(convertDelimiter('a,b\n\n1\n1,2,3', { from: ',', to: ';' }).text).toBe('a;b\n1\n1;2;3');
  });

  it('refuses an unclosed quote', () => {
    expect(() => convertDelimiter('a,b\n"1,2', { from: ',', to: '\t' })).toThrow(/never closed/);
  });

  it('says when nothing changes because both sides are the same', () => {
    const r = convertDelimiter('a,b\n1,2', { from: 'auto', to: ',' });
    expect(r.notes.join(' ')).toMatch(/already comma-separated/);
  });
});
