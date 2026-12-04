import { describe, it, expect } from 'vitest';
import { breakEven, marginToMarkup, markupToMargin, priceForMargin, priceForMarkup, pricing } from './pricing';

describe('markup', () => {
  it('adds the markup to the cost', () => {
    expect(priceForMarkup(40, 50)).toBeCloseTo(60, 10);
    expect(priceForMarkup(40, 0)).toBe(40);
  });

  it('refuses a markup that would make the price negative', () => {
    expect(() => priceForMarkup(40, -120)).toThrow(/below -100%/);
  });
});

describe('pricing from cost and price', () => {
  it('gives profit, margin and markup, which differ for the same sale', () => {
    const r = pricing(40, 60);
    expect(r.profit).toBeCloseTo(20, 10);
    expect(r.marginPct).toBeCloseTo(33.3333, 3);
    expect(r.markupPct).toBeCloseTo(50, 10);
  });

  it('shows a loss as a negative margin and markup', () => {
    const r = pricing(50, 40);
    expect(r.profit).toBeCloseTo(-10, 10);
    expect(r.marginPct).toBeCloseTo(-25, 10);
    expect(r.markupPct).toBeCloseTo(-20, 10);
  });

  it('has no markup at zero cost, but still a margin', () => {
    const r = pricing(0, 10);
    expect(r.marginPct).toBe(100);
    expect(r.markupPct).toBeNull();
  });

  it('refuses a price of zero, which has no margin', () => {
    expect(() => pricing(40, 0)).toThrow(/price/i);
  });
});

describe('price for a target margin', () => {
  it('divides the cost by what the margin leaves', () => {
    expect(priceForMargin(40, 50)).toBeCloseTo(80, 10);
    expect(priceForMargin(60, 25)).toBeCloseTo(80, 10);
    expect(priceForMargin(40, 0)).toBe(40);
  });

  it('refuses a margin of 100% or more, which no price reaches', () => {
    expect(() => priceForMargin(40, 100)).toThrow(/under 100%/);
    expect(() => priceForMargin(40, 120)).toThrow(/under 100%/);
  });
});

describe('converting between markup and margin', () => {
  it('turns a 50% markup into a 33.3% margin and back', () => {
    expect(markupToMargin(50)).toBeCloseTo(33.3333, 3);
    expect(marginToMarkup(markupToMargin(50))).toBeCloseTo(50, 10);
    expect(marginToMarkup(25)).toBeCloseTo(33.3333, 3);
  });

  it('refuses a 100% margin, which needs an infinite markup', () => {
    expect(() => marginToMarkup(100)).toThrow(/under 100%/);
  });
});

describe('break-even', () => {
  it('divides fixed costs by what each unit contributes', () => {
    const r = breakEven({ fixedCosts: 10000, price: 50, variableCost: 30 });
    expect(r.contribution).toBe(20);
    expect(r.contributionPct).toBeCloseTo(40, 10);
    expect(r.exactUnits).toBe(500);
    expect(r.units).toBe(500);
    expect(r.revenue).toBeCloseTo(25000, 10);
  });

  it('rounds a fractional unit count up, since part of a sale is no sale', () => {
    const r = breakEven({ fixedCosts: 10001, price: 50, variableCost: 30 });
    expect(r.exactUnits).toBeCloseTo(500.05, 10);
    expect(r.units).toBe(501);
    expect(r.revenue).toBeCloseTo(25002.5, 10);
  });

  it('adds a profit target on top of the fixed costs', () => {
    const r = breakEven({ fixedCosts: 10000, price: 50, variableCost: 30, targetProfit: 5000 });
    expect(r.units).toBe(750);
    expect(r.revenue).toBeCloseTo(37500, 10);
  });

  it('refuses a price at or below the variable cost', () => {
    expect(() => breakEven({ fixedCosts: 100, price: 30, variableCost: 30 })).toThrow(/never/);
  });
});
