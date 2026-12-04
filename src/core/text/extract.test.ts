import { describe, it, expect } from 'vitest';
import { extract, extractMarkdownLinks } from './extract';

const SAMPLE =
  'Mail Ana@Example.com or ana@example.com, (bob.lee+news@mail.co.uk). ' +
  'See https://example.com/a_(b), www.test.org/x?y=1. and http://x.io!\n' +
  'Call +44 20 7946 0958 or (555) 123-4567; not 2024-05-01. Paid $1,234.50, -3 items, 10-20 pages, 2.5e3.';

describe('extract', () => {
  it('finds email addresses, without trailing punctuation, de-duplicated ignoring case', () => {
    expect(extract(SAMPLE, 'emails', { dedupe: true })).toEqual(['Ana@Example.com', 'bob.lee+news@mail.co.uk']);
    expect(extract(SAMPLE, 'emails', { dedupe: false })).toHaveLength(3);
  });

  it('finds links, keeping balanced brackets and dropping the full stop after them', () => {
    expect(extract(SAMPLE, 'urls', { dedupe: true })).toEqual([
      'https://example.com/a_(b)',
      'www.test.org/x?y=1',
      'http://x.io',
    ]);
  });

  it('finds phone numbers in common shapes but not dates', () => {
    expect(extract(SAMPLE, 'phones', { dedupe: true })).toEqual(['+44 20 7946 0958', '(555) 123-4567']);
  });

  it('finds numbers as written, with signs only where they are signs', () => {
    expect(extract(SAMPLE, 'numbers', { dedupe: false })).toEqual(
      expect.arrayContaining(['1,234.50', '-3', '10', '20', '2.5e3']),
    );
    expect(extract('pages 10-20', 'numbers', { dedupe: false })).toEqual(['10', '20']);
    expect(extract('item 7a, the 3rd', 'numbers', { dedupe: false })).toEqual(['7', '3']);
  });

  it('dedupes exact repeats for everything but emails and links', () => {
    expect(extract('5 5 5.0', 'numbers', { dedupe: true })).toEqual(['5', '5.0']);
  });
});

describe('extractMarkdownLinks', () => {
  it('finds inline links, images, autolinks and reference definitions', () => {
    const md = 'See [the docs](https://a.dev/docs "Docs") and ![logo](img/logo.png).\n<https://b.dev>\n\n[ref]: https://c.dev/x\n`[not](a-link)`';
    expect(extractMarkdownLinks(md)).toEqual([
      { text: 'the docs', url: 'https://a.dev/docs', image: false },
      { text: 'logo', url: 'img/logo.png', image: true },
      { text: 'https://b.dev', url: 'https://b.dev', image: false },
      { text: 'ref', url: 'https://c.dev/x', image: false },
    ]);
  });

  it('handles brackets inside link text and URLs with parentheses', () => {
    expect(extractMarkdownLinks('[a [b] c](https://x.dev/w_(y))')).toEqual([
      { text: 'a [b] c', url: 'https://x.dev/w_(y)', image: false },
    ]);
  });

  it('skips links inside fenced code blocks', () => {
    expect(extractMarkdownLinks('```\n[a](b)\n```\n[c](d)')).toEqual([{ text: 'c', url: 'd', image: false }]);
  });
});
