import { describe, it, expect } from 'vitest';
import { tempoFilters, tempoToFit, MIN_TEMPO, MAX_TEMPO } from './tempo';

describe('tempoFilters', () => {
  it('uses one atempo inside its range', () => {
    expect(tempoFilters(1.5)).toEqual(['atempo=1.5']);
    expect(tempoFilters(0.75)).toEqual(['atempo=0.75']);
  });
  it('clamps to the offered range', () => {
    expect(tempoFilters(10)).toEqual([`atempo=${MAX_TEMPO}`]);
    expect(tempoFilters(0.1)).toEqual([`atempo=${MIN_TEMPO}`]);
  });
});

describe('tempoToFit', () => {
  it('finds the tempo that makes a file last a given time', () => {
    expect(tempoToFit(90, 60)).toEqual({ tempo: 1.5, clamped: false });
  });
  it('flags a length out of reach', () => {
    expect(tempoToFit(600, 60)).toEqual({ tempo: MAX_TEMPO, clamped: true });
    expect(tempoToFit(10, 0)).toBeNull();
  });
});
