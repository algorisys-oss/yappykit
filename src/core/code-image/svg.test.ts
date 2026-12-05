import { describe, expect, it } from 'vitest';
import { codeSvg, checkCode, CODE_DEFAULTS, MAX_CODE_CHARS, type CodeImageOptions } from './svg';

const o = (x: Partial<CodeImageOptions>): CodeImageOptions => ({ ...CODE_DEFAULTS, ...x });
const size = (svg: string) => /viewBox="0 0 (\d+) (\d+)"/.exec(svg)!.slice(1).map(Number);

describe('codeSvg', () => {
  it('sizes the picture from the longest line and the line count', () => {
    // 14 px type: 8.4 px a column, 21 px a line. Window: 20 px inside, 36 px bar. Medium padding: 48.
    const svg = codeSvg('const a = 1;\nx', o({ lineNumbers: false }));
    expect(size(svg)).toEqual([Math.ceil(12 * 8.4 + 40 + 96), 36 + 2 * 21 + 40 + 96]);
  });

  it('adds a gutter for line numbers', () => {
    const plain = size(codeSvg('a\nb', o({ lineNumbers: false })))[0]!;
    const numbered = size(codeSvg('a\nb', o({ lineNumbers: true })))[0]!;
    // One digit plus two columns of space: 145 px wide becomes ceil(169.6).
    expect(numbered - plain).toBe(25);
  });

  it('escapes the code so it cannot become markup', () => {
    const svg = codeSvg('<script>alert("&")</script>', o({ language: 'plain' }));
    expect(svg).not.toContain('<script>');
    expect(svg).toContain('&lt;script&gt;alert(&quot;&amp;&quot;)&lt;/script&gt;');
  });

  it('pins each line to its column width so any monospace font lines up', () => {
    const svg = codeSvg('abcd', o({ lineNumbers: false }));
    expect(svg).toContain('textLength="33.6"');
  });

  it('draws three window dots for the macOS frame and none without a frame', () => {
    expect(codeSvg('x', o({ frame: 'macos' })).match(/<circle/g)).toHaveLength(3);
    const bare = codeSvg('x', o({ frame: 'none', lineNumbers: false }));
    expect(bare).not.toContain('<circle');
    expect(size(bare)[1]).toBe(21 + 40 + 96);
  });

  it('shows the title in the bar and leaves the ground out when transparent', () => {
    const svg = codeSvg('x', o({ title: 'app.ts', background: null }));
    expect(svg).toContain('>app.ts</text>');
    expect(svg).not.toMatch(/<rect width="100%"/);
  });

  it('turns tabs into four spaces', () => {
    expect(codeSvg('\tx', o({ language: 'plain', lineNumbers: false }))).toContain('textLength="42"');
  });
});

describe('checkCode', () => {
  it('passes ordinary code and refuses code past the cap in words', () => {
    expect(checkCode('x')).toBeNull();
    expect(checkCode('')).toMatch(/Paste/);
    expect(checkCode('x'.repeat(MAX_CODE_CHARS + 1))).toMatch(/characters/);
    expect(checkCode('x\n'.repeat(400))).toMatch(/lines/);
  });
});
