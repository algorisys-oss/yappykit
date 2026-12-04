import { describe, it, expect } from 'vitest';
import { formatMarkdown, type FormatOptions } from './format';
import { markdownHtml } from './html';

const opts: FormatOptions = { bullet: '-', renumber: true };
const fmt = (md: string, o: Partial<FormatOptions> = {}) => formatMarkdown(md, { ...opts, ...o });

describe('formatMarkdown', () => {
  it('uses one bullet marker everywhere, keeping the indentation', () => {
    expect(fmt('* a\n* b\n  + c\n* d')).toBe('- a\n- b\n  - c\n- d\n');
    expect(fmt('- a\n- b', { bullet: '*' })).toBe('* a\n* b\n');
  });

  it('keeps two lists that sit side by side apart by giving the second the other marker', () => {
    expect(fmt('* a\n\n+ b\n\n* c')).toBe('- a\n\n* b\n\n- c\n');
  });

  it('turns underlined headings into # headings and tidies # headings', () => {
    expect(fmt('Title\n=====\n\nPart two\n--------')).toBe('# Title\n\n## Part two\n');
    expect(fmt('##   Spaced   ##\n###Not a heading')).toBe('## Spaced\n\n###Not a heading\n');
  });

  it('puts one blank line around headings and code fences, and squeezes long gaps', () => {
    expect(fmt('# A\ntext\n\n\n\nmore\n```\ncode\n```\nafter')).toBe('# A\n\ntext\n\nmore\n\n```\ncode\n```\n\nafter\n');
  });

  it('renumbers ordered lists from their first number, nested lists separately', () => {
    expect(fmt('1. a\n1. b\n   1. x\n   1. y\n1. c')).toBe('1. a\n2. b\n   1. x\n   2. y\n3. c\n');
    expect(fmt('3) a\n3) b')).toBe('3) a\n4) b\n');
    expect(fmt('1. a\n1. b', { renumber: false })).toBe('1. a\n1. b\n');
  });

  it('starts a new count after a paragraph', () => {
    expect(fmt('1. a\n1. b\n\nText.\n\n1. c\n1. d')).toBe('1. a\n2. b\n\nText.\n\n1. c\n2. d\n');
  });

  it('normalises thematic breaks without mistaking them for bullets', () => {
    expect(fmt('a\n\n* * *\n\nb\n\n___')).toBe('a\n\n---\n\nb\n\n---\n');
  });

  it('never touches the inside of code', () => {
    const fenced = '~~~\n* not a list\n# not a heading\n\n\n\n~~~\n';
    expect(fmt(fenced)).toBe(fenced);
    expect(fmt('Text\n\n    * code line\n    # code line\n')).toBe('Text\n\n    * code line\n    # code line\n');
  });

  it('leaves front matter alone', () => {
    const fm = '---\ntitle: x\n* y\n---\n\n# Hi\n';
    expect(fmt(fm)).toBe(fm);
  });

  it('strips trailing spaces but keeps a hard line break', () => {
    expect(fmt('one  \ntwo   \n\nthree \t')).toBe('one  \ntwo\n\nthree\n');
  });

  it('is stable: formatting twice changes nothing more', () => {
    const md = 'T\n=\n* a\n* b\n\n\n1. x\n1. y\n```\n  z\n```';
    expect(fmt(fmt(md))).toBe(fmt(md));
  });

  it('returns nothing for blank input', () => {
    expect(fmt('\n\n  \n')).toBe('');
  });

  it('changes how a real README looks in source, never how it renders', () => {
    const readme = [
      'Project',
      '=======',
      'A tool.  ',
      'Second line.',
      '## Install ##',
      '```sh',
      'npm i  thing',
      '',
      '',
      '```',
      '* one',
      '* two',
      '    * nested',
      '',
      '+ loose item',
      '',
      '1. first',
      '2. second',
      '> a quote',
      '> * with a list',
      '',
      '***',
      '<div align="center">html</div>',
      '',
      '    indented code',
      '',
      '| a | b |',
      '|---|---|',
      '| 1 | 2 |',
      'Text right after   ',
    ].join('\n');
    expect(markdownHtml(fmt(readme, { renumber: false }))).toBe(markdownHtml(readme));
  });
});

describe('formatMarkdown on hostile input', () => {
  it('stays linear on long runs of spaces and blank lines', () => {
    const long = '# a' + ' '.repeat(200_000) + 'b\n' + 'x' + ' '.repeat(200_000) + 'y\n    code\n' + '\n'.repeat(100_000) + '    more';
    const t = performance.now();
    formatMarkdown(long, opts);
    expect(performance.now() - t).toBeLessThan(500);
  });
});
