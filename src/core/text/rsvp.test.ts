import { describe, expect, it } from 'vitest';
import { readWords, focusIndex, wordDelayMs, readingMinutes } from './rsvp';

describe('readWords', () => {
  it('splits on any whitespace and drops empties', () => {
    expect(readWords('  One two\n\nthree\tfour ')).toEqual(['One', 'two', 'three', 'four']);
  });
});

describe('focusIndex', () => {
  it('sits a little left of the middle, as the eye reads a word', () => {
    expect(focusIndex('a')).toBe(0);
    expect(focusIndex('word')).toBe(1);
    expect(focusIndex('reading')).toBe(2);
    expect(focusIndex('comprehension')).toBe(3);
    expect(focusIndex('internationalisation')).toBe(4);
  });

  it('skips leading punctuation such as a quote mark', () => {
    expect(focusIndex('"word')).toBe(2);
  });
});

describe('wordDelayMs', () => {
  it('is 60,000 / wpm for a plain word', () => {
    expect(wordDelayMs('plain', 300)).toBe(200);
  });

  it('pauses longer at the end of a sentence and a little at a comma', () => {
    expect(wordDelayMs('end.', 300)).toBe(400);
    expect(wordDelayMs('pause,', 300)).toBe(300);
  });

  it('gives a long word more time', () => {
    expect(wordDelayMs('extraordinarily', 300)).toBe(260);
  });
});

describe('readingMinutes', () => {
  it('is words over speed, at least one minute shown as a fraction', () => {
    expect(readingMinutes(600, 300)).toBe(2);
    expect(readingMinutes(50, 300)).toBeCloseTo(0.1667, 3);
  });
});
