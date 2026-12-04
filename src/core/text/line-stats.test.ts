import { describe, it, expect } from 'vitest';
import { lineStats } from './line-stats';
import { analyzeText } from './analyze';

describe('lineStats', () => {
  it('counts nothing in empty text', () => {
    expect(lineStats('')).toMatchObject({ lines: 0, blank: 0, nonBlank: 0, lineBreaks: 0, endsWithBreak: false, longest: null, averageLength: 0, over: [] });
  });

  it('counts lines, blank lines and the longest line', () => {
    const text = 'a\nbb\n\n  \nccc';
    expect(lineStats(text)).toMatchObject({
      lines: 5,
      blank: 2,
      nonBlank: 3,
      lineBreaks: 4,
      endsWithBreak: false,
      longest: { line: 5, length: 3 },
      averageLength: 2,
    });
    expect(lineStats(text).lines).toBe(analyzeText(text).lines);
  });

  it('does not count a final line break as another line, but does count it as a break', () => {
    expect(lineStats('one\ntwo\n')).toMatchObject({ lines: 2, lineBreaks: 2, endsWithBreak: true });
    expect(lineStats('one\r\ntwo')).toMatchObject({ lines: 2, lineBreaks: 1 });
  });

  it('keeps the first of equally long lines as the longest', () => {
    expect(lineStats('abc\nxyz').longest).toEqual({ line: 1, length: 3 });
  });

  it('counts an emoji as one character of a line', () => {
    expect(lineStats('😀😀').longest).toEqual({ line: 1, length: 2 });
  });

  it('lists the lines longer than a width', () => {
    expect(lineStats('short\na much longer line\nmid line', 8).over).toEqual([2]);
  });
});
