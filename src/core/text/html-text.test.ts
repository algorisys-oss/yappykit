import { describe, it, expect } from 'vitest';
import { htmlText } from './html-text';

const text = (html: string, o = { bullets: true }) => htmlText(new DOMParser().parseFromString(html, 'text/html').body, o);

describe('htmlText', () => {
  it('keeps the words, a blank line between paragraphs and one line per <br>', () => {
    expect(text('<h1>Hi&nbsp;there</h1><p>Tom &amp; <b>Jerry</b><br>next</p><p>last</p>')).toBe('Hi there\n\nTom & Jerry\nnext\n\nlast');
  });

  it('collapses source whitespace but keeps preformatted text', () => {
    expect(text('<p>  a\n    b  </p><pre>  x\n    y</pre>')).toBe('a b\n\n  x\n    y');
  });

  it('puts list items on their own lines, with bullets or without', () => {
    expect(text('<ul><li>one</li><li>two</li></ul><ol><li>first</li></ol>')).toBe('• one\n• two\n\n1. first');
    expect(text('<ul><li>one</li><li>two</li></ul>', { bullets: false })).toBe('one\ntwo');
  });

  it('puts table cells on one line, separated by tabs', () => {
    expect(text('<table><tr><th>a</th><th>b</th></tr><tr><td>1</td><td>2</td></tr></table>')).toBe('a\tb\n1\t2');
  });

  it('drops scripts, styles, comments and the head', () => {
    const doc = new DOMParser().parseFromString('<head><title>T</title></head><body>a<script>alert("<b>")</script><style>p{}</style><!-- note -->b</body>', 'text/html');
    expect(htmlText(doc.body, { bullets: true })).toBe('ab');
  });

  it('leaves a lone < that is not a tag alone', () => {
    expect(text('1 < 2 and 3 > 2')).toBe('1 < 2 and 3 > 2');
  });
});
