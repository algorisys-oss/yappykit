import { describe, it, expect } from 'vitest';
import { pitchFilters, pitchRatio, MIN_SEMITONES, MAX_SEMITONES } from './pitch';
import { AudioJobError } from './format';

describe('pitchFilters', () => {
  it('raises an octave by doubling the rate and halving the tempo', () => {
    expect(pitchFilters(12, 16000)).toEqual(['asetrate=32000', 'aresample=16000', 'atempo=0.5']);
  });
  it('lowers an octave the other way', () => {
    expect(pitchFilters(-12, 16000)).toEqual(['asetrate=8000', 'aresample=16000', 'atempo=2']);
  });
  it('rounds a semitone to a whole sample rate, and sets the tempo from the rounded rate so the length holds', () => {
    expect(pitchFilters(1, 44100)).toEqual(['asetrate=46722', 'aresample=44100', 'atempo=0.943881']);
  });
  it('clamps to an octave each way', () => {
    expect(pitchFilters(40, 1000)).toEqual(pitchFilters(MAX_SEMITONES, 1000));
    expect(pitchFilters(-40, 1000)).toEqual(pitchFilters(MIN_SEMITONES, 1000));
  });
  it('cannot work without the sample rate', () => {
    expect(() => pitchFilters(2, null)).toThrow(AudioJobError);
  });
});

it('turns semitones into a frequency ratio', () => {
  expect(pitchRatio(12)).toBe(2);
  expect(pitchRatio(0)).toBe(1);
});
