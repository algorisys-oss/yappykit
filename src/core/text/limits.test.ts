import { describe, it, expect } from 'vitest';
import { smsInfo, PLATFORM_LIMITS } from './limits';

describe('smsInfo', () => {
  it('starts at one empty GSM-7 message', () => {
    expect(smsInfo('')).toEqual({ encoding: 'GSM-7', units: 0, segments: 0, perSegment: 160, left: 160, culprit: null });
  });

  it('fits 160 plain characters in one message and splits at 153 after that', () => {
    expect(smsInfo('a'.repeat(160))).toMatchObject({ segments: 1, left: 0 });
    expect(smsInfo('a'.repeat(161))).toEqual({ encoding: 'GSM-7', units: 161, segments: 2, perSegment: 153, left: 145, culprit: null });
  });

  it('counts the GSM extension characters as two', () => {
    expect(smsInfo('€{}')).toMatchObject({ encoding: 'GSM-7', units: 6 });
  });

  it('keeps accents the GSM alphabet has, and switches to UCS-2 for one it lacks', () => {
    expect(smsInfo('café')).toMatchObject({ encoding: 'GSM-7', units: 4 });
    expect(smsInfo('naïve')).toMatchObject({ encoding: 'UCS-2', units: 5, perSegment: 70, culprit: 'ï' });
  });

  it('counts an emoji as two UCS-2 units and splits at 67 past 70', () => {
    expect(smsInfo('ok 😀')).toMatchObject({ encoding: 'UCS-2', units: 5, culprit: '😀' });
    expect(smsInfo('ï'.repeat(70))).toMatchObject({ segments: 1, left: 0 });
    expect(smsInfo('ï'.repeat(71))).toMatchObject({ segments: 2, perSegment: 67, left: 63 });
  });
});

describe('PLATFORM_LIMITS', () => {
  it('has unique ids and positive limits', () => {
    expect(new Set(PLATFORM_LIMITS.map((l) => l.id)).size).toBe(PLATFORM_LIMITS.length);
    for (const l of PLATFORM_LIMITS) expect(l.limit).toBeGreaterThan(0);
  });
});
