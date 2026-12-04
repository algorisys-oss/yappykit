import { describe, expect, it } from 'vitest';
import { LOREM_LIMITS, LOREM_WORDS, lorem, loremOutput } from './lorem';

const words = (s: string) => s.toLowerCase().replace(/[.,]/g, '').split(/\s+/).filter(Boolean);
const bank = new Set(LOREM_WORDS);

describe('lorem', () => {
  it('makes the number of each unit asked for', () => {
    expect(lorem('paragraphs', 3, false)).toHaveLength(3);
    expect(lorem('sentences', 7, false)).toHaveLength(7);
    expect(lorem('words', 40, false)).toHaveLength(40);
    expect(lorem('items', 5, false)).toHaveLength(5);
  });

  it('opens with the classic line when asked', () => {
    expect(lorem('words', 5, true).join(' ')).toBe('Lorem ipsum dolor sit amet');
    expect(lorem('sentences', 2, true)[0]).toBe('Lorem ipsum dolor sit amet, consectetur adipiscing elit.');
    expect(lorem('paragraphs', 1, true)[0]!.startsWith('Lorem ipsum dolor sit amet, consectetur adipiscing elit. ')).toBe(true);
    expect(lorem('items', 3, true)[0]).toBe('Lorem ipsum dolor sit amet');
  });

  it('uses only words from the classic passage', () => {
    for (const p of lorem('paragraphs', 5, false)) for (const w of words(p)) expect(bank.has(w)).toBe(true);
  });

  it('writes sentences the way prose looks: a capital, then a full stop', () => {
    for (const s of lorem('sentences', 50, false)) {
      expect(s).toMatch(/^[A-Z][a-z, ]+\.$/);
      const n = words(s).length;
      expect(n).toBeGreaterThanOrEqual(6);
      expect(n).toBeLessThanOrEqual(14);
    }
  });

  it('keeps list items short and without a full stop', () => {
    for (const item of lorem('items', 30, false)) {
      expect(item).toMatch(/^[A-Z][a-z ]+$/);
      expect(words(item).length).toBeLessThanOrEqual(6);
    }
  });

  it('is repeatable from the same random bytes', () => {
    const replay = () => {
      let i = 0;
      return (n: number) => Uint8Array.from({ length: n }, () => (i++ * 37) % 256);
    };
    expect(lorem('paragraphs', 2, false, replay())).toEqual(lorem('paragraphs', 2, false, replay()));
  });

  it('refuses counts past the limit, in words a person can act on', () => {
    expect(() => lorem('paragraphs', LOREM_LIMITS.paragraphs + 1, false)).toThrow(/up to 100 paragraphs/);
    expect(() => lorem('words', 0, false)).toThrow(/at least 1/);
  });
});

describe('loremOutput', () => {
  it('separates paragraphs with a blank line in plain text', () => {
    expect(loremOutput(['A.', 'B.'], 'paragraphs', 'plain')).toBe('A.\n\nB.');
    expect(loremOutput(['A.', 'B.'], 'sentences', 'plain')).toBe('A. B.');
    expect(loremOutput(['a', 'b'], 'words', 'plain')).toBe('a b');
    expect(loremOutput(['A', 'B'], 'items', 'plain')).toBe('A\nB');
  });

  it('wraps HTML in the elements each unit belongs in', () => {
    expect(loremOutput(['A.', 'B.'], 'paragraphs', 'html')).toBe('<p>A.</p>\n<p>B.</p>');
    expect(loremOutput(['A.', 'B.'], 'sentences', 'html')).toBe('<p>A. B.</p>');
    expect(loremOutput(['A', 'B'], 'items', 'html')).toBe('<ul>\n  <li>A</li>\n  <li>B</li>\n</ul>');
  });
});
