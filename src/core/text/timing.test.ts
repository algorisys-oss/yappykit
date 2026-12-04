import { describe, it, expect } from 'vitest';
import { secondsAt, wordsIn, SPEAKING_PACES } from './timing';
import { analyzeText, SPEAKING_WPM } from './analyze';

describe('timing', () => {
  it('turns words into seconds the same way analyzeText does', () => {
    const text = Array.from({ length: 400 }, () => 'word').join(' ');
    expect(secondsAt(400, SPEAKING_WPM)).toBe(analyzeText(text).speakingSeconds);
    expect(secondsAt(0, SPEAKING_WPM)).toBe(0);
  });

  it('turns a time slot into the most words that fit, rounding down', () => {
    expect(wordsIn(300, 150)).toBe(750);
    expect(wordsIn(61, 150)).toBe(152);
  });

  it('offers the default speaking pace among its presets', () => {
    expect(SPEAKING_PACES.map((p) => p.wpm)).toContain(SPEAKING_WPM);
  });
});
