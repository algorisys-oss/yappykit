import { describe, it, expect } from 'vitest';
import { dtmfPair, parseDialString, dtmfTimeline, KEYPAD, TONE_S, GAP_S } from './dtmf';

describe('DTMF', () => {
  it('uses the standard row and column frequencies', () => {
    expect(dtmfPair('1')).toEqual({ low: 697, high: 1209 });
    expect(dtmfPair('5')).toEqual({ low: 770, high: 1336 });
    expect(dtmfPair('0')).toEqual({ low: 941, high: 1336 });
    expect(dtmfPair('#')).toEqual({ low: 941, high: 1477 });
    expect(dtmfPair('D')).toEqual({ low: 941, high: 1633 });
  });
  it('lays out the 16-key pad', () => {
    expect(KEYPAD.flat()).toHaveLength(16);
  });
  it('reads a typed number, skipping spacing and turning letters into keypad digits', () => {
    expect(parseDialString('+1 (800) 555-0199')).toEqual({ keys: [...'18005550199'], ignored: [] });
    expect(parseDialString('1-800-FLOWERS').keys.join('')).toBe('18003569377');
    expect(parseDialString('*21#').keys.join('')).toBe('*21#');
    expect(parseDialString('12!3')).toEqual({ keys: ['1', '2', '3'], ignored: ['!'] });
  });
  it('times each key with a gap between them', () => {
    const t = dtmfTimeline(['1', '2']);
    expect(t.tones).toEqual([
      { key: '1', start: 0, end: TONE_S, low: 697, high: 1209 },
      { key: '2', start: TONE_S + GAP_S, end: 2 * TONE_S + GAP_S, low: 697, high: 1336 },
    ]);
    expect(t.duration).toBeCloseTo(2 * TONE_S + GAP_S);
    expect(dtmfTimeline([]).duration).toBe(0);
  });
});
