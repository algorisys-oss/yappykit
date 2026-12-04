import { describe, it, expect } from 'vitest';
import { solveSimpleInterest } from './simple-interest';

describe('simple interest, I = P × r × t', () => {
  it('works out the interest', () => {
    const r = solveSimpleInterest('interest', { principal: 5_000, ratePct: 4, years: 3 });
    expect(r.interest).toBeCloseTo(600, 9);
    expect(r.total).toBeCloseTo(5_600, 9);
  });

  it('solves for the principal', () => {
    expect(solveSimpleInterest('principal', { ratePct: 4, years: 3, interest: 600 }).principal).toBeCloseTo(5_000, 9);
  });

  it('solves for the rate', () => {
    expect(solveSimpleInterest('rate', { principal: 5_000, years: 3, interest: 600 }).ratePct).toBeCloseTo(4, 9);
  });

  it('solves for the time', () => {
    expect(solveSimpleInterest('years', { principal: 5_000, ratePct: 4, interest: 600 }).years).toBeCloseTo(3, 9);
  });

  it('says why a solve has no answer instead of dividing by zero', () => {
    expect(() => solveSimpleInterest('years', { principal: 5_000, ratePct: 0, interest: 600 })).toThrow(/rate/);
    expect(() => solveSimpleInterest('rate', { principal: 0, years: 3, interest: 600 })).toThrow(/principal/i);
    expect(() => solveSimpleInterest('principal', { ratePct: 4, years: 0, interest: 600 })).toThrow(/time/i);
  });
});
