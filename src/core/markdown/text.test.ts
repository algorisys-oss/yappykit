import { describe, it, expect } from 'vitest';
import { markdownText } from './text';

describe('markdownText', () => {
  it('gives one line per block, with the formatting and soft line breaks gone', () => {
    const md = '# The *title*\n\nA paragraph that was\nwrapped at forty columns,\nwith a [link](http://x.com).\n\n- one\n- **two**\n\n> quoted\n> text';
    expect(markdownText(md)).toBe(
      'The title\nA paragraph that was wrapped at forty columns, with a link.\n• one\n• two\nquoted text',
    );
  });

  it('keeps code exactly, line by line', () => {
    expect(markdownText('```js\nconst a = 1;\n  indent();\n```')).toBe('const a = 1;\n  indent();');
  });

  it('reads a table row by row', () => {
    expect(markdownText('| a | b |\n|---|---|\n| 1 | *2* |')).toBe('a | b\n1 | 2');
  });

  it('numbers ordered lists and nests sub-items', () => {
    expect(markdownText('3. three\n4. four\n   - deep')).toBe('3. three\n4. four\n  • deep');
  });

  it('treats two Markdown spellings of the same words as the same text', () => {
    expect(markdownText('Title\n=====\n\n__bold__ and *it*')).toBe(markdownText('# Title\n\n**bold** and _it_'));
  });

  it('drops raw HTML tags but keeps their words', () => {
    expect(markdownText('<div align="center">Hello <b>there</b></div>')).toBe('Hello there');
  });
});
