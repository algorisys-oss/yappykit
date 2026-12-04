import { describe, it, expect } from 'vitest';
import { doubledWords, repeatedPhrases } from './repeats';

describe('doubledWords', () => {
  it('finds a word typed twice in a row, even across a line break, ignoring case', () => {
    expect(doubledWords('I saw the\nThe cat. It is is fine. That that works? No: no.')).toEqual([
      { word: 'the', line: 1, text: 'the\nThe' },
      { word: 'is', line: 2, text: 'is is' },
      { word: 'that', line: 2, text: 'That that' },
    ]);
  });

  it('does not join words split by punctuation', () => {
    expect(doubledWords('No, no. Bye. Bye')).toEqual([]);
  });
});

describe('repeatedPhrases', () => {
  const text =
    'At the end of the day we ship. At the end of the day, we rest. The end of the road.';

  it('finds phrases used more than once, without fragments that only ever appear inside them', () => {
    // "the end of the" is in all three sentences, one more than the long phrase,
    // so it earns its own row. "the day" and "end of the day" never appear
    // outside "at the end of the day", so they are not listed separately.
    expect(repeatedPhrases(text, { minWords: 2, maxWords: 6, minCount: 2 })).toEqual([
      { phrase: 'at the end of the day', words: 6, count: 2 },
      { phrase: 'the end of the', words: 4, count: 3 },
    ]);
  });

  it('does not run a phrase across a sentence end', () => {
    expect(repeatedPhrases('Go home. Now go home. Now', { minWords: 2, maxWords: 3, minCount: 2 })).toEqual([
      { phrase: 'go home', words: 2, count: 2 },
    ]);
  });

  it('leaves out phrases made only of common words', () => {
    expect(repeatedPhrases('of the cat, of the dog', { minWords: 2, maxWords: 2, minCount: 2 })).toEqual([]);
  });
});
