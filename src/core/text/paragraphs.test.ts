import { describe, it, expect } from 'vitest';
import { splitParagraphs, paragraphStats } from './paragraphs';
import { analyzeText } from './analyze';

describe('splitParagraphs', () => {
  it('splits at blank lines, the way analyzeText counts', () => {
    const text = '\n\nFirst line\nstill first.\n \nSecond.\n\n\n\nThird.\n';
    expect(splitParagraphs(text, 'blank-line')).toEqual(['First line\nstill first.', 'Second.', 'Third.']);
    expect(splitParagraphs(text, 'blank-line')).toHaveLength(analyzeText(text).paragraphs);
  });

  it('can treat every line as a paragraph, for text pasted from a word processor', () => {
    expect(splitParagraphs('One.\nTwo.\n\nThree.', 'line-break')).toEqual(['One.', 'Two.', 'Three.']);
  });

  it('finds nothing in blank text', () => {
    expect(splitParagraphs(' \n\n\t', 'blank-line')).toEqual([]);
  });
});

describe('paragraphStats', () => {
  const text = 'Dear Ms. Rao, I am writing about the role.\n\nI have five years of experience. I lead a team.\n\nThanks.';

  it('lists each paragraph with its words and sentences', () => {
    const s = paragraphStats(text, 'blank-line');
    expect(s.count).toBe(3);
    expect(s.list.map((p) => [p.n, p.words, p.sentences])).toEqual([
      [1, 9, 1],
      [2, 10, 2],
      [3, 1, 1],
    ]);
    expect(s.averageWords).toBeCloseTo(20 / 3);
    expect(s.longest).toEqual({ n: 2, words: 10 });
  });

  it('reports nothing for empty text', () => {
    expect(paragraphStats('', 'blank-line')).toEqual({ count: 0, averageWords: 0, longest: null, list: [] });
  });
});
