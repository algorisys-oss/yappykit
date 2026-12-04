import { describe, it, expect } from 'vitest';
import { itemsToText, joinPages, countWords, type TextItem } from './text-layout';

/** A text run at (x, y) in PDF space (y grows upwards), 10pt, ~5pt per char. */
const run = (str: string, x: number, y: number, size = 10): TextItem => ({
  str,
  x,
  y,
  width: str.length * size * 0.5,
  height: size,
});

describe('itemsToText', () => {
  it('returns an empty string for a page with no text', () => {
    expect(itemsToText([])).toBe('');
    expect(itemsToText([run('', 0, 700), run('   ', 10, 700)])).toBe('');
  });

  it('joins runs on one line, adding a space only where there is a gap', () => {
    // "Hello" ends at x=25; "world" starts 5pt later: a word gap.
    expect(itemsToText([run('Hello', 0, 700), run('world', 30, 700)])).toBe('Hello world');
    // A word split into two runs by kerning sits flush: no space.
    expect(itemsToText([run('Hel', 0, 700), run('lo', 15, 700)])).toBe('Hello');
  });

  it('does not double a space the PDF already put in the text', () => {
    expect(itemsToText([run('Hello ', 0, 700), run('world', 34, 700)])).toBe('Hello world');
  });

  it('orders lines top to bottom and runs left to right, whatever order they arrive in', () => {
    const items = [run('second', 0, 688), run('line', 40, 700), run('First', 0, 700)];
    expect(itemsToText(items)).toBe('First line\nsecond');
  });

  it('keeps a slightly raised run (a superscript) on its own line', () => {
    expect(itemsToText([run('E = mc', 0, 700), run('2', 31, 703, 6)])).toBe('E = mc2');
  });

  it('separates paragraphs with a blank line when the vertical gap is large', () => {
    const items = [run('One', 0, 700), run('two', 0, 688), run('Three', 0, 650)];
    expect(itemsToText(items)).toBe('One\ntwo\n\nThree');
  });
});

describe('joinPages', () => {
  it('separates pages with a blank line', () => {
    expect(joinPages(['a', 'b'], { pageNumbers: false })).toBe('a\n\nb');
  });

  it('labels each page when asked', () => {
    expect(joinPages(['a', 'b'], { pageNumbers: true })).toBe('Page 1\n\na\n\nPage 2\n\nb');
  });

  it('keeps an empty page in the numbering rather than renumbering the rest', () => {
    expect(joinPages(['a', '', 'c'], { pageNumbers: true })).toBe(
      'Page 1\n\na\n\nPage 2\n\n\n\nPage 3\n\nc',
    );
    expect(joinPages(['a', '', 'c'], { pageNumbers: false })).toBe('a\n\nc');
  });
});

describe('countWords', () => {
  it('counts whitespace-separated words', () => {
    expect(countWords('')).toBe(0);
    expect(countWords('  one two\nthree  ')).toBe(3);
  });
});
