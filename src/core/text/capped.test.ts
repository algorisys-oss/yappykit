import { describe, it, expect } from 'vitest';
import { MAX_CONVERT_CHARS, toCurlyQuotes, toPlainLetters, toStraightQuotes } from './capped';

describe('quote conversion', () => {
  it('straightens curly quotes and apostrophes', () => {
    expect(toStraightQuotes('“It’s fine,” she said.')).toBe('"It\'s fine," she said.');
  });

  it('curls straight quotes, including ones that were already partly curly', () => {
    expect(toCurlyQuotes('"It\'s fine,” she said. \'Rock \'n\' roll\'')).toBe('“It’s fine,” she said. ‘Rock ’n’ roll’');
  });
});

describe('toPlainLetters', () => {
  it('turns styled letters back into plain ones', () => {
    expect(toPlainLetters('𝐁𝐨𝐥𝐝 𝓼𝓬𝓻𝓲𝓹𝓽 ⓒⓘⓡⓒⓛⓔ')).toBe('Bold script circle');
  });
});

describe('the input cap', () => {
  it('refuses text past the cap with a message that says how much it takes', () => {
    const big = 'a'.repeat(MAX_CONVERT_CHARS + 1);
    for (const f of [toStraightQuotes, toCurlyQuotes, toPlainLetters]) {
      expect(() => f(big)).toThrow('up to 1,000,000 characters');
    }
    expect(toPlainLetters('a'.repeat(MAX_CONVERT_CHARS))).toHaveLength(MAX_CONVERT_CHARS);
  });
});
