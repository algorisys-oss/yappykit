import { describe, it, expect } from 'vitest';
import { noiseSamples, makeLoopable, rng, NOISE_RMS } from './noise';

const rms = (x: Float32Array) => Math.sqrt(x.reduce((a, v) => a + v * v, 0) / x.length);
/** Average step between samples, relative to level: high for hiss, low for rumble. */
const roughness = (x: Float32Array) => {
  let d = 0;
  for (let i = 1; i < x.length; i++) d += Math.abs(x[i]! - x[i - 1]!);
  return d / (x.length - 1) / rms(x);
};

describe('noise', () => {
  const n = 44100;
  const white = noiseSamples('white', n, rng(1));
  const pink = noiseSamples('pink', n, rng(1));
  const brown = noiseSamples('brown', n, rng(1));

  it('makes every colour the same RMS level, so switching does not jump in loudness', () => {
    for (const x of [white, pink, brown]) expect(rms(x)).toBeCloseTo(NOISE_RMS, 3);
  });
  it('keeps every sample inside full scale', () => {
    for (const x of [white, pink, brown]) expect(Math.max(...x.map(Math.abs))).toBeLessThanOrEqual(1);
  });
  it('gets smoother from white to pink to brown, as the high frequencies fall away', () => {
    expect(roughness(white)).toBeGreaterThan(roughness(pink) * 1.5);
    expect(roughness(pink)).toBeGreaterThan(roughness(brown) * 2);
  });
  it('is repeatable from a seed', () => {
    expect(noiseSamples('pink', 100, rng(7))).toEqual(noiseSamples('pink', 100, rng(7)));
  });
  it('makes a loop whose seam is no bigger a step than the rest', () => {
    const loop = makeLoopable(noiseSamples('brown', n + 2000, rng(3)), 2000);
    expect(loop.length).toBe(n);
    const seam = Math.abs(loop[0]! - loop[n - 1]!);
    let max = 0;
    for (let i = 1; i < n; i++) max = Math.max(max, Math.abs(loop[i]! - loop[i - 1]!));
    expect(seam).toBeLessThanOrEqual(max);
  });
});
