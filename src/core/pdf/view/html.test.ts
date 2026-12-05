import { describe, it, expect } from 'vitest';
import { documentToHtml, escapeHtml } from './html';
import type { TextItem } from '../text-layout';

/** The text runs pdf.js reads from page 1 of tests/e2e/fixtures/sample-4p.pdf. */
const fixturePage = (n: number): TextItem[] => [
  { str: `Page ${n}`, x: 72, y: 760, width: 88.7, height: 28 },
  { str: '', x: 72, y: 720, width: 0, height: 0 },
  { str: 'The quick brown fox jumps over the lazy dog.', x: 72, y: 720, width: 240.8, height: 12 },
  { str: 'Second line of text on this page.', x: 72, y: 700, width: 170.8, height: 12 },
];

const body = (y: number, str: string): TextItem => ({ str, x: 72, y, width: str.length * 6, height: 12 });

describe('documentToHtml', () => {
  it('turns the fixture into a heading and two paragraphs per page', () => {
    const r = documentToHtml([fixturePage(1)], 'sample-4p');
    expect(r.html).toContain('<section id="page-1">\n<h1>Page 1</h1>\n<p>The quick brown fox jumps over the lazy dog.</p>\n<p>Second line of text on this page.</p>\n</section>');
    expect(r.headings).toBe(1);
    expect(r.paragraphs).toBe(2);
  });

  it('is a whole document with a title', () => {
    const r = documentToHtml([fixturePage(1)], 'Q3 <draft>');
    expect(r.html.startsWith('<!DOCTYPE html>\n<html>\n<head>\n<meta charset="utf-8">')).toBe(true);
    expect(r.html).toContain('<title>Q3 &lt;draft&gt;</title>');
    expect(r.html.trimEnd().endsWith('</html>')).toBe(true);
  });

  it('joins lines that sit close together into one paragraph', () => {
    const r = documentToHtml([[body(700, 'First line of a'), body(686, 'paragraph that wraps.'), body(650, 'A new one.')]], 'x');
    expect(r.html).toContain('<p>First line of a paragraph that wraps.</p>\n<p>A new one.</p>');
  });

  it('ranks heading sizes, largest first', () => {
    const r = documentToHtml(
      [[
        { str: 'Title', x: 72, y: 800, width: 100, height: 30 },
        { str: 'Section', x: 72, y: 750, width: 100, height: 18 },
        body(720, 'Body text that is long enough to be the body size of this page.'),
        body(706, 'More body text on the next line of the same paragraph here.'),
      ]],
      'x',
    );
    expect(r.html).toContain('<h1>Title</h1>\n<h2>Section</h2>\n<p>');
    expect(r.headings).toBe(2);
  });

  it('does not invent headings when every line is one size', () => {
    const r = documentToHtml([[body(700, 'One.'), body(650, 'Two.')]], 'x');
    expect(r.headings).toBe(0);
    expect(r.html).not.toMatch(/<h\d/);
  });

  it('keeps a page with no text as a marked, empty section', () => {
    const r = documentToHtml([fixturePage(1), [], fixturePage(3)], 'x');
    expect(r.html).toContain('<section id="page-2">\n<!-- Page 2 has no text. It may be blank or a scanned image. -->\n</section>');
    expect(r.emptyPages).toEqual([2]);
  });

  it('escapes text so a PDF cannot inject markup', () => {
    const r = documentToHtml([[body(700, '<script>alert(1)</script> & "x"')]], 'x');
    expect(r.html).toContain('<p>&lt;script&gt;alert(1)&lt;/script&gt; &amp; &quot;x&quot;</p>');
    expect(r.html).not.toContain('<script>');
  });
});

describe('escapeHtml', () => {
  it('escapes the five special characters', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  });
});
