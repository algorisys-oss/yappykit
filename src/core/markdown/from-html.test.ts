import { describe, it, expect } from 'vitest';
import { htmlToMarkdown, checkHtmlSize, MAX_HTML_CHARS } from './from-html';
import { markdownHtml } from './html';

const md = (html: string) => htmlToMarkdown(new DOMParser().parseFromString(html, 'text/html').body);

describe('htmlToMarkdown', () => {
  it('converts headings, paragraphs and inline styles', () => {
    expect(md('<h1>Title</h1><p>Some <strong>bold</strong>, <em>italic</em> and <code>code</code>.</p><h3>Sub</h3>')).toBe(
      '# Title\n\nSome **bold**, *italic* and `code`.\n\n### Sub\n',
    );
  });

  it('collapses HTML whitespace the way a browser does', () => {
    expect(md('<p>  one\n   two   <b> three </b></p>')).toBe('one two **three**\n');
  });

  it('converts links and images, keeping titles', () => {
    expect(md('<p><a href="https://a.com/x" title="T">site</a> <img src="i.png" alt="pic"></p>')).toBe(
      '[site](https://a.com/x "T") ![pic](i.png)\n',
    );
  });

  it('converts nested lists', () => {
    expect(md('<ul><li>a<ul><li>b</li></ul></li><li>c</li></ul><ol start="3"><li>x</li><li>y</li></ol>')).toBe(
      '- a\n  - b\n- c\n\n3. x\n4. y\n',
    );
  });

  it('keeps code blocks exactly, with their language', () => {
    expect(md('<pre><code class="language-js">if (a) {\n  b();\n}</code></pre>')).toBe('```js\nif (a) {\n  b();\n}\n```\n');
  });

  it('uses a longer fence when the code holds one', () => {
    expect(md('<pre>```\nx\n```</pre>')).toBe('````\n```\nx\n```\n````\n');
  });

  it('converts quotes, rules and line breaks', () => {
    expect(md('<blockquote><p>one<br>two</p></blockquote><hr><p>end</p>')).toBe('> one\\\n> two\n\n---\n\nend\n');
  });

  it('converts a table with a header row', () => {
    expect(md('<table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>1</td><td>x|y</td></tr></tbody></table>')).toBe(
      '| A | B |\n| --- | --- |\n| 1 | x\\|y |\n',
    );
  });

  it('escapes characters that would otherwise become Markdown', () => {
    expect(md('<p>2 * 3 = 6 and a_b [c]</p><p># not a heading</p><p>1. not a list</p>')).toBe(
      '2 \\* 3 = 6 and a\\_b \\[c\\]\n\n\\# not a heading\n\n1\\. not a list\n',
    );
  });

  it('drops scripts, styles and the head', () => {
    const doc = new DOMParser().parseFromString('<head><title>T</title><style>p{}</style></head><body><script>x()</script><p>ok</p></body>', 'text/html');
    expect(htmlToMarkdown(doc.body)).toBe('ok\n');
  });

  it('keeps the text of tags it has no Markdown for', () => {
    expect(md('<div><span>plain</span> <u>under</u></div><del>gone</del>')).toBe('plain under\n\n~~gone~~\n');
  });

  it('round-trips rendered Markdown back to Markdown that renders the same', () => {
    const src = [
      '# Project *name*',
      '',
      'Some **bold**, a [link](https://a.com "T"), `code` and ~~old~~ text with 2 * 3 and a_b.',
      '',
      '- one',
      '- two',
      '  1. inner',
      '  2. inner two',
      '',
      '> quoted and more',
      '',
      '```js',
      'const x = `a`;',
      '```',
      '',
      '| a | b |',
      '| --- | --- |',
      '| 1 | 2 |',
      '',
      '---',
      '',
      '![alt](i.png)',
    ].join('\n');
    const html = markdownHtml(src);
    expect(markdownHtml(md(html))).toBe(html);
  });
});

describe('checkHtmlSize', () => {
  it('passes text under the cap and explains the cap past it', () => {
    expect(() => checkHtmlSize('<p>x</p>')).not.toThrow();
    expect(() => checkHtmlSize('x'.repeat(MAX_HTML_CHARS + 1))).toThrow(/^That is 1,000,001 characters\. This tool takes up to 1,000,000/);
  });
});
