import { describe, expect, it } from 'vitest';
import { MAX_ISSUES, reportText, validateCsv } from './validate';

describe('validateCsv', () => {
  it('passes a clean file', () => {
    const r = validateCsv('id,name\n1,Ann\n2,"Lee, Bo"\n', { delimiter: 'auto' });
    expect(r.issues).toEqual([]);
    expect(r.summary).toBe('No problems found. 3 rows and 2 columns, comma-separated.');
  });

  it('reports rows with the wrong number of cells, with row and line', () => {
    const r = validateCsv('a,b,c\n1,2,3\n4,5\n"x\ny",7,8,9', { delimiter: ',' });
    expect(r.issues).toEqual([
      { row: 3, line: 3, kind: 'columns', message: 'Row 3 (line 3) has 2 cells; the header has 3.' },
      { row: 4, line: 4, kind: 'columns', message: 'Row 4 (lines 4 to 5) has 4 cells; the header has 3.' },
    ]);
    expect(r.summary).toBe('2 problems found in 4 rows, comma-separated.');
  });

  it('reports an unclosed quote at the row it opens on', () => {
    const r = validateCsv('a,b\n1,2\n3,"oops\n4,5\n', { delimiter: ',' });
    expect(r.issues[r.issues.length - 1]).toMatchObject({ row: 3, line: 3, kind: 'unclosed' });
    expect(r.issues[r.issues.length - 1]!.message).toMatch(/never closed/);
  });

  it('reports a stray quote with its column', () => {
    const r = validateCsv('a,b\n1,5" disk', { delimiter: ',' });
    expect(r.issues).toEqual([
      expect.objectContaining({ row: 2, line: 2, kind: 'quote', message: expect.stringMatching(/^Row 2 \(line 2\), column 2:/) }),
    ]);
  });

  it('reports empty and repeated header names', () => {
    const kinds = validateCsv('id,,id\n1,2,3', { delimiter: ',' }).issues.map((i) => i.message);
    expect(kinds).toEqual(['Column 2 of the header has no name.', 'Column 3 of the header repeats the name "id".']);
  });

  it('reports blank lines between rows but not a trailing line break', () => {
    const r = validateCsv('a\n1\n\n2\n', { delimiter: ',' });
    expect(r.issues).toEqual([{ row: 3, line: 3, kind: 'blank', message: 'Row 3 (line 3) is blank.' }]);
  });

  it('stops listing after the cap but still counts everything', () => {
    const text = 'a,b\n' + '1\n'.repeat(MAX_ISSUES + 5);
    const r = validateCsv(text, { delimiter: ',' });
    expect(r.issues).toHaveLength(MAX_ISSUES);
    expect(r.total).toBe(MAX_ISSUES + 5);
    expect(reportText(r)).toMatch(/and 5 more/);
  });

  it('says when the input is empty', () => {
    expect(() => validateCsv('', { delimiter: 'auto' })).toThrow(/Paste some CSV/);
  });
});

describe('reportText', () => {
  it('lists the summary then each problem', () => {
    const r = validateCsv('a,b\n1', { delimiter: ',' });
    expect(reportText(r)).toBe('1 problem found in 2 rows, comma-separated.\n\nRow 2 (line 2) has 1 cell; the header has 2.');
  });
});
