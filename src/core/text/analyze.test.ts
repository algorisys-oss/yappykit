import { describe, it, expect } from 'vitest';
import { analyzeText, topWords, READING_WPM, SPEAKING_WPM } from './analyze';

describe('analyzeText', () => {
  it('counts an empty text as all zeros', () => {
    expect(analyzeText('')).toMatchObject({
      characters: 0, charactersNoSpaces: 0, words: 0, sentences: 0, paragraphs: 0, lines: 0, nonEmptyLines: 0, readingSeconds: 0,
    });
  });

  it('counts the worked example from the page by hand', () => {
    // 2 paragraphs, 3 lines, 3 sentences, 12 words.
    const text = 'The cat sat. It was happy!\nThen it slept.\n\nThe end, really?';
    const a = analyzeText(text);
    expect(a.words).toBe(12);
    expect(a.sentences).toBe(4);
    expect(a.paragraphs).toBe(2);
    expect(a.lines).toBe(4);
    expect(a.nonEmptyLines).toBe(3);
    expect(a.characters).toBe(text.length);
    expect(a.charactersNoSpaces).toBe(text.replace(/\s/g, '').length);
  });

  it('counts an emoji or an accented letter as one character, as a person would', () => {
    expect(analyzeText('👨‍👩‍👧 café').characters).toBe(6);
    expect(analyzeText('é').characters).toBe(1);
  });

  it('counts contractions, hyphenated words and numbers as one word each', () => {
    expect(analyzeText("don't re-use 3.14 or 1,000").words).toBe(5);
    expect(analyzeText('— · …').words).toBe(0);
  });

  it('does not end a sentence at a decimal point, and counts an ellipsis run once', () => {
    expect(analyzeText('Pi is 3.14 today. Really...').sentences).toBe(2);
    expect(analyzeText('No full stop at the end').sentences).toBe(1);
  });

  it('counts every line, blank ones too, but not a final line break as a new line', () => {
    const a = analyzeText('\n\none\n\n\n\ntwo\n\n');
    expect(a.paragraphs).toBe(2);
    expect(a.lines).toBe(8);
    expect(a.nonEmptyLines).toBe(2);
    expect(analyzeText('one\n').lines).toBe(1);
  });

  it('turns words into reading and speaking time at fixed rates', () => {
    const text = Array.from({ length: READING_WPM }, () => 'word').join(' ');
    expect(analyzeText(text).readingSeconds).toBe(60);
    expect(analyzeText(text).speakingSeconds).toBe(Math.round((READING_WPM / SPEAKING_WPM) * 60));
  });
});

describe('topWords', () => {
  it('ranks words case-insensitively, most used first, ties alphabetical', () => {
    expect(topWords('Cat dog cat bird DOG cat', { skipCommon: false })).toEqual([
      { word: 'cat', count: 3 },
      { word: 'dog', count: 2 },
      { word: 'bird', count: 1 },
    ]);
  });

  it('can leave out common words like "the" and "and"', () => {
    expect(topWords('the cat and the dog', { skipCommon: true }).map((w) => w.word)).toEqual(['cat', 'dog']);
  });

  it('stops at the limit', () => {
    expect(topWords('a b c d', { skipCommon: false, limit: 2 })).toHaveLength(2);
  });
});

describe('formatDuration', () => {
  it('writes seconds, minutes and hours plainly', async () => {
    const { formatDuration } = await import('./analyze');
    expect(formatDuration(0)).toBe('0 sec');
    expect(formatDuration(45)).toBe('45 sec');
    expect(formatDuration(120)).toBe('2 min');
    expect(formatDuration(125)).toBe('2 min 5 sec');
    expect(formatDuration(3720)).toBe('1 hr 2 min');
  });
});
