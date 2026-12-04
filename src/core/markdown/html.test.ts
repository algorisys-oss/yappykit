import { describe, it, expect } from 'vitest';
import { markdownHtml, htmlPage, fileStem } from './html';
import { renderMarkdown } from './render';

describe('markdownHtml', () => {
  it('gives the same HTML as renderMarkdown for ordinary Markdown', () => {
    const md = '# Hi *there*\n\n## Setup\n\n## Setup\n\n- one\n- two\n\n| a |\n|---|\n| 1 |';
    expect(markdownHtml(md)).toBe(renderMarkdown(md));
  });

  it('leaves raw HTML in, because it runs where there is no DOM to clean it with', () => {
    expect(markdownHtml('<script>x</script>')).toContain('<script>');
  });
});

describe('htmlPage', () => {
  it('wraps a fragment in a complete UTF-8 page with an escaped title', () => {
    const page = htmlPage('<p>x</p>\n', 'Tom & <Jerry>');
    expect(page.startsWith('<!DOCTYPE html>\n<html lang="en">')).toBe(true);
    expect(page).toContain('<meta charset="utf-8">');
    expect(page).toContain('<title>Tom &amp; &lt;Jerry&gt;</title>');
    expect(page).toContain('<body>\n<p>x</p>\n</body>');
  });

  it('falls back to a plain title', () => {
    expect(htmlPage('', '')).toContain('<title>Document</title>');
  });
});

describe('fileStem', () => {
  it('names a file after the first # heading', () => {
    expect(fileStem('intro\n# Trip plan: *May*  \n## x')).toBe('trip-plan-may');
  });

  it('falls back to "document" and keeps names short', () => {
    expect(fileStem('## no title')).toBe('document');
    expect(fileStem('# ' + 'word '.repeat(40)).length).toBeLessThanOrEqual(60);
  });
});
