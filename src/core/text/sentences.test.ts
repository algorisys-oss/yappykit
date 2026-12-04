import { describe, it, expect } from 'vitest';
import { splitSentences, sentenceStats } from './sentences';

describe('splitSentences', () => {
  it('finds nothing in empty or punctuation-only text', () => {
    expect(splitSentences('')).toEqual([]);
    expect(splitSentences(' ... ')).toEqual([]);
  });

  it('agrees with the plain count on ordinary text', () => {
    expect(splitSentences('The cat sat. It was happy!\nThen it slept.\n\nThe end, really?')).toEqual([
      'The cat sat.',
      'It was happy!',
      'Then it slept.',
      'The end, really?',
    ]);
    expect(splitSentences('Pi is 3.14 today. Really...')).toHaveLength(2);
    expect(splitSentences('No full stop at the end')).toEqual(['No full stop at the end']);
  });

  it('does not end a sentence after a title or an initial', () => {
    expect(splitSentences('Dr. Patel met J. K. Rowling. They talked.')).toEqual(['Dr. Patel met J. K. Rowling.', 'They talked.']);
    expect(splitSentences('Mrs. Shah and Mr. Lee vs. the rest. Done.')).toHaveLength(2);
  });

  it('does not end a sentence when the next word starts in lower case', () => {
    expect(splitSentences('I like pets, e.g. cats. Wait... what? No.')).toEqual(['I like pets, e.g. cats.', 'Wait... what?', 'No.']);
  });

  it('keeps a closing quote or bracket with its sentence', () => {
    expect(splitSentences('He said "Stop." She left. (It was late.) Fine.')).toEqual([
      'He said "Stop."',
      'She left.',
      '(It was late.)',
      'Fine.',
    ]);
  });

  it('still ends a sentence at an abbreviation-like word that is not a title', () => {
    expect(splitSentences('We met at 9 a.m. She was late.')).toHaveLength(2);
  });
});

describe('sentenceStats', () => {
  const text = 'Short one. This second sentence has exactly seven words. Tiny.';

  it('counts, averages and finds the longest sentence', () => {
    const s = sentenceStats(text, 25);
    expect(s.count).toBe(3);
    expect(s.averageWords).toBeCloseTo(10 / 3);
    expect(s.longest).toEqual({ text: 'This second sentence has exactly seven words.', words: 7 });
    expect(s.long).toEqual([]);
  });

  it('lists sentences over the length limit with their place in the text', () => {
    expect(sentenceStats(text, 6).long).toEqual([{ n: 2, text: 'This second sentence has exactly seven words.', words: 7 }]);
  });

  it('reports nothing for empty text', () => {
    expect(sentenceStats('', 25)).toEqual({ count: 0, averageWords: 0, longest: null, long: [] });
  });
});

describe('splitSentences at the input cap', () => {
  it('stays linear when no stop ends a sentence, a million characters in well under the cap budget', () => {
    // Every ". " is followed by a lower-case word, so the whole text is one sentence.
    const text = 'ab. cd. '.repeat(125_000);
    const t0 = performance.now();
    expect(splitSentences(text)).toHaveLength(1);
    expect(performance.now() - t0).toBeLessThan(1500);
  });
});
