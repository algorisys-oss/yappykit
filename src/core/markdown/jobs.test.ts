import { describe, it, expect } from 'vitest';
import { runJob, MAX_MARKDOWN_CHARS } from './jobs';

describe('runJob', () => {
  it('renders, lists headings, finds links, formats and diffs', () => {
    expect(runJob({ op: 'html', md: '# Hi' })).toEqual({ ok: true, value: '<h1 id="hi">Hi</h1>\n' });
    expect(runJob({ op: 'toc', md: '# A\n## B\n## C', opts: { depth: 'sections', ordered: false } })).toEqual({
      ok: true,
      value: '- [B](#b)\n- [C](#c)',
    });
    expect(runJob({ op: 'links', md: '[a](http://a.com)' })).toEqual({
      ok: true,
      value: [{ text: 'a', url: 'http://a.com', image: false }],
    });
    expect(runJob({ op: 'format', md: '* a', opts: { bullet: '-', renumber: true } })).toEqual({ ok: true, value: '- a\n' });
  });

  it('diffs the source, or only the wording', () => {
    const source = runJob({ op: 'diff', a: '*hi*', b: '_hi_', mode: 'source', ignoreCase: false });
    const wording = runJob({ op: 'diff', a: '*hi*', b: '_hi_', mode: 'wording', ignoreCase: false });
    expect(source.ok && source.value.map((l) => l.type)).toEqual(['del', 'add']);
    expect(wording.ok && wording.value.map((l) => l.type)).toEqual(['same']);
  });

  it('refuses text past the cap with a plain message', () => {
    const r = runJob({ op: 'html', md: 'x'.repeat(MAX_MARKDOWN_CHARS + 1) });
    expect(r).toEqual({ ok: false, error: expect.stringMatching(/^That is 1,000,001 characters\. This tool takes up to 1,000,000/) });
  });

  it('turns a parser crash into a message instead of throwing', () => {
    const r = runJob({ op: 'html', md: '>'.repeat(20000) + ' x' });
    expect(r.ok).toBe(false);
  });
});
