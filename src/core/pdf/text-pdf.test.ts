import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { wrapLine, layoutText, buildTextPdf, textPdfName, PRESETS, type TextPdfOptions } from './text-pdf';

/** Every character 5pt wide at 10pt: easy to reason about, like Courier. */
const mono = (s: string, size: number) => s.length * size * 0.5;
const w10 = (s: string) => mono(s, 10);

const opts = (over: Partial<TextPdfOptions> = {}): TextPdfOptions => ({
  paper: 'a4',
  margin: 'wide',
  family: 'courier',
  size: 10,
  ...over,
});

describe('wrapLine', () => {
  it('leaves a line that fits alone, trailing spaces and all', () => {
    expect(wrapLine('hello world  ', 100, w10)).toEqual(['hello world  ']);
  });

  it('breaks at spaces, filling each line as far as it goes', () => {
    // 50pt holds 10 characters.
    expect(wrapLine('one two three four', 50, w10)).toEqual(['one two', 'three four']);
  });

  it('keeps the indent on the first line and does not carry it onto the rest', () => {
    expect(wrapLine('    if (a) return b', 50, w10)).toEqual(['    if (a)', 'return b']);
  });

  it('does not let the space before a break push a word onto the next line', () => {
    // "abcd efghi" is exactly 10 characters; the space after it must not count.
    expect(wrapLine('abcd efghi jk', 50, w10)).toEqual(['abcd efghi', 'jk']);
  });

  it('cuts a word wider than the line where it must', () => {
    expect(wrapLine('aaaaaaaaaaaaaaaaaaaaaaaaa', 50, w10)).toEqual(['aaaaaaaaaa', 'aaaaaaaaaa', 'aaaaa']);
    expect(wrapLine('go https://example.com/abcdef', 50, w10)).toEqual(['go', 'https://ex', 'ample.com/', 'abcdef']);
  });
});

describe('layoutText', () => {
  it('fits 53 lines of 10pt on a wide-margin A4 page, and the 54th starts a second page', () => {
    // Text area 841.89 - 2 * 72; the first baseline sits one size below the top
    // margin and each next one 13pt (1.3 x size) lower: floor(687.89 / 13) + 1 = 53.
    const lines = (n: number) => Array.from({ length: n }, (_, i) => `line ${i + 1}`).join('\n');
    expect(layoutText(lines(53), opts(), mono).pages).toHaveLength(1);
    const two = layoutText(lines(54), opts(), mono);
    expect(two.pages).toHaveLength(2);
    expect(two.pages[1]).toEqual(['line 54']);
  });

  it('starts a new page at a form feed, without adding a blank page for a final one', () => {
    expect(layoutText('a\fb\fc', opts(), mono).pages).toEqual([['a'], ['b'], ['c']]);
    expect(layoutText('a\fb\f', opts(), mono).pages).toEqual([['a'], ['b']]);
    expect(layoutText('a\f\fb', opts(), mono).pages).toEqual([['a'], [], ['b']]);
  });

  it('reads Windows and old Mac line endings as line breaks', () => {
    expect(layoutText('a\r\nb\rc', opts(), mono).pages).toEqual([['a', 'b', 'c']]);
  });

  it('expands tabs to the next stop of four columns', () => {
    expect(layoutText('a\tb\n\tc', opts(), mono).pages[0]).toEqual(['a   b', '    c']);
  });

  it('wraps long lines to the text width of the page', () => {
    // A4 wide margins: 595.28 - 144 = 451.28pt, which holds 90 characters at 5pt.
    const long = 'x'.repeat(100);
    expect(layoutText(long, opts(), mono).pages[0]).toEqual(['x'.repeat(90), 'x'.repeat(10)]);
  });

  it('prints what the font cannot draw as "?" and lists each such character once', () => {
    const out = layoutText('naïve ₹5 and ₹6 in Привет', opts(), mono);
    expect(out.pages[0]).toEqual(['naïve ?5 and ?6 in ??????']);
    expect(out.missing).toEqual(['₹', 'П', 'р', 'и', 'в', 'е', 'т']);
  });

  it('gives empty text one empty page', () => {
    expect(layoutText('', opts(), mono).pages).toEqual([[]]);
  });

  it('uses the paper and margin asked for', () => {
    const out = layoutText('a', opts({ paper: 'letter', margin: 'narrow' }), mono);
    expect([out.width, out.height, out.margin]).toEqual([612, 792, 36]);
  });
});

describe('PRESETS', () => {
  it('sets a code listing in Courier, which keeps columns lined up', () => {
    expect(PRESETS.find((p) => p.key === 'code')?.family).toBe('courier');
  });
});

describe('buildTextPdf', () => {
  it('writes the pages the layout asked for, at the paper size chosen', async () => {
    const text = Array.from({ length: 60 }, (_, i) => `Line ${i + 1}`).join('\n') + '\fLast page';
    const out = await buildTextPdf({ text, options: opts({ paper: 'letter' }), title: 'notes' });
    const doc = await PDFDocument.load(out.bytes);
    expect(out.pages).toBe(3);
    expect(doc.getPageCount()).toBe(3);
    expect(doc.getPage(0).getSize()).toEqual({ width: 612, height: 792 });
    expect(doc.getTitle()).toBe('notes');
    expect(out.missing).toEqual([]);
  });

  it('does not throw on characters the standard fonts lack, and reports them', async () => {
    const out = await buildTextPdf({ text: 'Price: ₹500', options: opts({ family: 'helvetica' }) });
    expect(out.pages).toBe(1);
    expect(out.missing).toEqual(['₹']);
  });
});

describe('textPdfName', () => {
  it('names the PDF after the text file it came from', () => {
    expect(textPdfName('notes.txt')).toBe('notes.pdf');
    expect(textPdfName('README')).toBe('README.pdf');
    expect(textPdfName(null)).toBe('text.pdf');
  });
});
