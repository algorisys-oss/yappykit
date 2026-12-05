import { describe, it, expect } from 'vitest';
import { normalizeFilters, normalizeRate, LOUDNESS_TARGETS, MIN_LUFS, MAX_LUFS } from './normalize';

describe('normalizeFilters', () => {
  it('runs loudnorm at the target', () => {
    expect(normalizeFilters({ lufs: -16, truePeak: -1.5 })).toEqual(['loudnorm=I=-16:TP=-1.5:LRA=11']);
  });
  it('clamps the target to what loudnorm accepts', () => {
    expect(normalizeFilters({ lufs: 0, truePeak: -1 })[0]).toBe(`loudnorm=I=${MAX_LUFS}:TP=-1:LRA=11`);
    expect(normalizeFilters({ lufs: -90, truePeak: -1 })[0]).toBe(`loudnorm=I=${MIN_LUFS}:TP=-1:LRA=11`);
  });
});

it('names the common targets', () => {
  expect(LOUDNESS_TARGETS.map((t) => t.lufs)).toEqual([-16, -14, -23]);
});

it('returns to the source rate, since loudnorm works at 192 kHz', () => {
  expect(normalizeRate(44100)).toBe(44100);
  expect(normalizeRate(null)).toBe(48000);
});
