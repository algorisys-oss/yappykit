import { describe, it, expect } from 'vitest';
import { fitFades, fadeFilters } from './fade';

describe('fitFades', () => {
  it('leaves fades that fit alone', () => {
    expect(fitFades(1, 2, 10)).toEqual({ fadeIn: 1, fadeOut: 2 });
  });
  it('shrinks both in proportion when together they are longer than the file', () => {
    expect(fitFades(3, 1, 2)).toEqual({ fadeIn: 1.5, fadeOut: 0.5 });
  });
  it('treats negative or missing lengths as no fade', () => {
    expect(fitFades(-1, Number.NaN, 2)).toEqual({ fadeIn: 0, fadeOut: 0 });
  });
});

describe('fadeFilters', () => {
  it('fades in from the start and out to the end', () => {
    expect(fadeFilters(0.5, 1, 2)).toEqual(['afade=t=in:st=0:d=0.5', 'afade=t=out:st=1:d=1']);
  });
  it('skips a fade of zero', () => {
    expect(fadeFilters(0, 1, 2)).toEqual(['afade=t=out:st=1:d=1']);
    expect(fadeFilters(0, 0, 2)).toEqual([]);
  });
});
