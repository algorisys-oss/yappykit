import { describe, expect, it } from 'vitest';
import { scoreTyping, practiceText, COMMON_WORDS } from './typing';

describe('scoreTyping', () => {
  it('counts five characters as a word and reports net WPM from correct characters', () => {
    const target = 'the quick brown fox jumps';
    const s = scoreTyping(target, target, 60_000);
    expect(s.correct).toBe(25);
    expect(s.errors).toBe(0);
    expect(s.wpm).toBe(5);
    expect(s.accuracy).toBe(100);
  });

  it('counts wrong characters as errors and leaves them out of net WPM', () => {
    const s = scoreTyping('hello world', 'hallo world', 30_000);
    expect(s.errors).toBe(1);
    expect(s.correct).toBe(10);
    expect(s.rawWpm).toBe(4.4);
    expect(s.wpm).toBe(4);
    expect(s.accuracy).toBe(90.9);
  });

  it('is zero for nothing typed or no time', () => {
    expect(scoreTyping('abc', '', 10_000).wpm).toBe(0);
    expect(scoreTyping('abc', 'abc', 0).wpm).toBe(0);
  });
});

describe('practiceText', () => {
  it('is the asked number of common words, the same for the same random source', () => {
    let n = 0;
    const rnd = () => ((n = (n * 9301 + 49297) % 233280) / 233280);
    const a = practiceText(30, rnd);
    n = 0;
    const b = practiceText(30, rnd);
    expect(a).toBe(b);
    expect(a.split(' ')).toHaveLength(30);
    for (const w of a.split(' ')) expect(COMMON_WORDS).toContain(w);
  });
});
