import { describe, it, expect } from 'vitest';
import { textProfile, lixBand } from './profile';

describe('textProfile', () => {
  it('is empty for empty text', () => {
    expect(textProfile('')).toEqual({
      words: 0, uniqueWords: 0, variety: 0, averageWordLength: 0, averageSentenceWords: 0,
      averageParagraphWords: 0, longWords: 0, lix: null, longestWord: null,
    });
  });

  it('works out the averages by hand on a short text', () => {
    const p = textProfile("The cat sat. The cat's happy.");
    expect(p.words).toBe(6);
    expect(p.uniqueWords).toBe(5);
    expect(p.variety).toBeCloseTo(5 / 6);
    // 3+3+3+3+4+5 letters; the apostrophe is not a letter.
    expect(p.averageWordLength).toBeCloseTo(21 / 6);
    expect(p.averageSentenceWords).toBe(3);
    expect(p.averageParagraphWords).toBe(6);
    expect(p.longWords).toBe(0);
    expect(p.lix).toBe(3);
    expect(p.longestWord).toBe('happy');
  });

  it('scores long words in LIX: words per sentence plus the share over six letters', () => {
    const p = textProfile('Extraordinary circumstances happened yesterday.');
    expect(p.longWords).toBe(4);
    expect(p.lix).toBe(104);
  });
});

describe('lixBand', () => {
  it('names the usual LIX bands', () => {
    expect(lixBand(20)).toBe('very easy');
    expect(lixBand(35)).toBe('easy');
    expect(lixBand(45)).toBe('medium');
    expect(lixBand(55)).toBe('hard');
    expect(lixBand(70)).toBe('very hard');
  });
});
