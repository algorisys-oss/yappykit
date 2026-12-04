import { describe, it, expect } from 'vitest';
import { MAX_NUMBER_CHARS, wordsFor } from './number-words';

describe('a number in words for the page', () => {
  it('writes negatives and decimals in plain lowercase by default', () => {
    expect(wordsFor('-1,250.75')).toBe('minus one thousand two hundred fifty point seven five');
  });

  it('adds the British "and" and the letter case asked for', () => {
    expect(wordsFor('101', { and: true, letterCase: 'sentence' })).toBe('One hundred and one');
    expect(wordsFor('21', { letterCase: 'title' })).toBe('Twenty-One');
    expect(wordsFor('7', { letterCase: 'upper' })).toBe('SEVEN');
  });

  it('refuses an input longer than the cap, which only long decimals could reach', () => {
    expect(() => wordsFor('0.' + '1'.repeat(MAX_NUMBER_CHARS))).toThrow('too long');
  });
});
