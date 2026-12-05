import { describe, it, expect } from 'vitest';
import { sweepFrequencyAt, describeSweep, clampHz } from './sweep';

describe('log sweep', () => {
  it('starts and ends where asked', () => {
    expect(sweepFrequencyAt(0, 20, 20000, 10)).toBeCloseTo(20);
    expect(sweepFrequencyAt(10, 20, 20000, 10)).toBeCloseTo(20000);
  });
  it('spends equal time on each octave, so half way is the geometric mean', () => {
    expect(sweepFrequencyAt(5, 20, 20000, 10)).toBeCloseTo(Math.sqrt(20 * 20000), 6);
    expect(sweepFrequencyAt(5, 100, 400, 10)).toBeCloseTo(200, 6);
  });
  it('holds the end frequency past the end, and the start before it', () => {
    expect(sweepFrequencyAt(12, 20, 2000, 10)).toBeCloseTo(2000);
    expect(sweepFrequencyAt(-1, 20, 2000, 10)).toBeCloseTo(20);
  });
  it('sweeps downwards too', () => {
    expect(sweepFrequencyAt(5, 400, 100, 10)).toBeCloseTo(200, 6);
  });
  it('describes the sweep in words', () => {
    expect(describeSweep(20, 20000, 10)).toBe('20 Hz to 20,000 Hz in 10 s');
  });
  it('keeps frequencies inside what a 44.1 kHz file can hold', () => {
    expect(clampHz(5)).toBe(10);
    expect(clampHz(30000)).toBe(22000);
    expect(clampHz(NaN)).toBe(10);
  });
});
