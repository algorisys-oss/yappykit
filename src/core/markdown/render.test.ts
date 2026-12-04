import { describe, it, expect } from 'vitest';
import { renderMarkdown, slugger } from './render';

describe('renderMarkdown', () => {
  it('renders the common syntax and GitHub tables', () => {
    const html = renderMarkdown('# Hi *there*\n\n- one\n- two\n\n| a |\n|---|\n| 1 |\n\n~~old~~ `code`');
    expect(html).toContain('<h1 id="hi-there">Hi <em>there</em></h1>');
    expect(html).toContain('<li>one</li>');
    expect(html).toContain('<td>1</td>');
    expect(html).toContain('<del>old</del>');
    expect(html).toContain('<code>code</code>');
  });

  it('removes scripts, event handlers and javascript: links from raw HTML and links', () => {
    const html = renderMarkdown(
      '<script>alert(1)</script>\n\n<img src="x" onerror="alert(2)">\n\n[click](javascript:alert(3))',
    );
    expect(html).not.toMatch(/<script|onerror|javascript:/i);
    expect(html).toContain('<img src="x">');
  });

  it('gives repeated headings distinct ids, as GitHub does', () => {
    const html = renderMarkdown('## Setup\n\n## Setup');
    expect(html).toContain('id="setup"');
    expect(html).toContain('id="setup-1"');
  });
});

describe('slugger', () => {
  it('makes GitHub-style anchors', () => {
    const slug = slugger();
    expect(slug('Hello, World!')).toBe('hello-world');
    expect(slug('Hello, World!')).toBe('hello-world-1');
    expect(slug('Café & crème: 2.0')).toBe('café--crème-20');
    expect(slug('  snake_case and-dash ')).toBe('snake_case-and-dash');
  });
});
