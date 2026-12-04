import { describe, it, expect } from 'vitest';
import { runScan, MAX_SCAN_CHARS, MAX_PHRASES, MAX_TOP_WORDS } from './scan';

describe('runScan extract', () => {
  const text = 'Mail Ana@Example.com, ana@example.com or bob@mail.co.uk.';

  it('lists what it found, and how many there were before duplicates went', () => {
    expect(runScan({ job: 'extract', kind: 'emails', text, dedupe: true })).toEqual({
      job: 'extract',
      items: ['Ana@Example.com', 'bob@mail.co.uk'],
      found: 3,
    });
  });

  it('keeps every repeat when asked to', () => {
    expect(runScan({ job: 'extract', kind: 'numbers', text: '5 5 7', dedupe: false })).toEqual({
      job: 'extract',
      items: ['5', '5', '7'],
      found: 3,
    });
  });
});

describe('runScan words', () => {
  it('finds doubled words and ranks the words used more than once', () => {
    const r = runScan({ job: 'words', text: 'The cat saw the the dog.\nThe cat ran.', skipCommon: false });
    expect(r).toEqual({
      job: 'words',
      words: 9,
      doubled: [{ word: 'the', line: 1, text: 'the the' }],
      top: [
        { word: 'the', count: 4 },
        { word: 'cat', count: 2 },
      ],
    });
  });

  it('can leave common words out of the ranking, but never out of the doubled list', () => {
    const r = runScan({ job: 'words', text: 'The cat saw the the dog.\nThe cat ran.', skipCommon: true });
    expect(r).toMatchObject({
      doubled: [{ word: 'the', line: 1, text: 'the the' }],
      top: [{ word: 'cat', count: 2 }],
    });
  });

  it('lists at most MAX_TOP_WORDS words', () => {
    const many = Array.from({ length: MAX_TOP_WORDS + 5 }, (_, i) => `w${i} w${i}`).join(' ');
    const r = runScan({ job: 'words', text: many, skipCommon: false });
    expect(r.job === 'words' && r.top).toHaveLength(MAX_TOP_WORDS);
  });
});

describe('runScan phrases', () => {
  it('finds phrases of at least the chosen length used more than once', () => {
    const text = 'At the end of the day we ship. At the end of the day, we rest. The end of the road.';
    expect(runScan({ job: 'phrases', text, minWords: 2 })).toEqual({
      job: 'phrases',
      total: 2,
      phrases: [
        { phrase: 'the end of the', words: 4, count: 3 },
        { phrase: 'at the end of the day', words: 6, count: 2 },
      ],
    });
    expect(runScan({ job: 'phrases', text, minWords: 5 })).toMatchObject({
      phrases: [{ phrase: 'at the end of the day', words: 6, count: 2 }],
    });
  });

  it('ranks the most used first and lists at most MAX_PHRASES of them', () => {
    const text = Array.from({ length: MAX_PHRASES + 10 }, (_, i) => `red w${i}. red w${i}.`).join(' ') + ' big dog. big dog. big dog.';
    const r = runScan({ job: 'phrases', text, minWords: 2 });
    expect(r.job === 'phrases' && r.total).toBe(MAX_PHRASES + 11);
    expect(r.job === 'phrases' && r.phrases).toHaveLength(MAX_PHRASES);
    expect(r.job === 'phrases' && r.phrases[0]).toEqual({ phrase: 'big dog', words: 2, count: 3 });
  });
});

describe('runScan limits', () => {
  it('refuses text past the cap instead of scanning it', () => {
    const text = 'a'.repeat(MAX_SCAN_CHARS + 1);
    expect(runScan({ job: 'words', text, skipCommon: false })).toEqual({ job: 'too-long', chars: MAX_SCAN_CHARS + 1 });
  });
});
