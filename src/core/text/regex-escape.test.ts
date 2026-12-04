import { describe, it, expect } from 'vitest';
import { escapeRegex } from './regex-escape';

describe('escapeRegex', () => {
  it('escapes every character with a meaning in a pattern', () => {
    expect(escapeRegex('1+1=2? (yes) [a-z] {2} ^$ | . * \\ /')).toBe(
      '1\\+1=2\\? \\(yes\\) \\[a-z\\] \\{2\\} \\^\\$ \\| \\. \\* \\\\ \\/',
    );
  });

  it('produces a pattern that matches the text literally, even in unicode mode', () => {
    const tricky = 'price: $5.00 (approx.) [*] a/b c|d \\n ^_^ 😀';
    const re = new RegExp(`^${escapeRegex(tricky)}$`, 'u');
    expect(re.test(tricky)).toBe(true);
    expect(re.test(tricky.replace('.', 'x'))).toBe(false);
  });

  it('joins lines into one alternation on request, skipping blank lines', () => {
    expect(escapeRegex('a.b\n\nc+d\n', { joinLines: true })).toBe('a\\.b|c\\+d');
    const re = new RegExp(`^(?:${escapeRegex('a.b\nc+d', { joinLines: true })})$`);
    expect(re.test('c+d')).toBe(true);
    expect(re.test('axb')).toBe(false);
  });

  it('also escapes spaces and # for verbose mode on request', () => {
    expect(escapeRegex('a b#c', { verbose: true })).toBe('a\\ b\\#c');
  });
});
