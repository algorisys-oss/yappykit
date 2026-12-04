import { describe, it, expect } from 'vitest';
import { diffWords, wordDiffStats } from './word-diff';

describe('diffWords', () => {
  it('marks the words removed and added, joining runs', () => {
    expect(diffWords('The quick brown fox jumps.', 'The slow brown fox leaps high.')).toEqual([
      { type: 'same', text: 'The ' },
      { type: 'del', text: 'quick' },
      { type: 'add', text: 'slow' },
      { type: 'same', text: ' brown fox ' },
      { type: 'del', text: 'jumps' },
      { type: 'add', text: 'leaps high' },
      { type: 'same', text: '.' },
    ]);
  });

  it('can ignore case', () => {
    expect(diffWords('Hello World', 'hello world', { ignoreCase: true })).toEqual([{ type: 'same', text: 'hello world' }]);
  });

  it('counts changed words, not characters', () => {
    expect(wordDiffStats(diffWords('a b c', 'a x y c'))).toEqual({ added: 2, removed: 1 });
  });

  it('handles empty sides', () => {
    expect(diffWords('', 'new text')).toEqual([{ type: 'add', text: 'new text' }]);
    expect(diffWords('', '')).toEqual([]);
  });
});
