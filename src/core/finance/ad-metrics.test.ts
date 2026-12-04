import { describe, it, expect } from 'vitest';
import { AD_METRICS, solveAdMetric, breakEvenRoas, roasProfit } from './ad-metrics';

describe('solving an ad metric for whichever part is missing', () => {
  it('works out cost per click from spend and clicks', () => {
    const r = solveAdMetric('cpc', 'rate', { amount: 500, count: 400 });
    expect(r).toEqual({ amount: 500, count: 400, rate: 1.25 });
  });

  it('works out the budget for a number of clicks at a known CPC', () => {
    expect(solveAdMetric('cpc', 'amount', { count: 800, rate: 1.25 }).amount).toBeCloseTo(1000, 10);
  });

  it('works out how many clicks a budget buys', () => {
    expect(solveAdMetric('cpc', 'count', { amount: 300, rate: 1.5 }).count).toBeCloseTo(200, 10);
  });

  it('scales CPM by a thousand impressions', () => {
    expect(solveAdMetric('cpm', 'rate', { amount: 250, count: 50_000 }).rate).toBeCloseTo(5, 10);
    expect(solveAdMetric('cpm', 'count', { amount: 100, rate: 8 }).count).toBeCloseTo(12_500, 10);
    expect(solveAdMetric('cpm', 'amount', { count: 200_000, rate: 4.5 }).amount).toBeCloseTo(900, 10);
  });

  it('gives CTR and conversion rate in percent', () => {
    expect(solveAdMetric('ctr', 'rate', { amount: 150, count: 12_000 }).rate).toBeCloseTo(1.25, 10);
    expect(solveAdMetric('ctr', 'count', { amount: 300, rate: 2 }).count).toBeCloseTo(15_000, 10);
    expect(solveAdMetric('conversion', 'rate', { amount: 45, count: 1_800 }).rate).toBeCloseTo(2.5, 10);
    expect(solveAdMetric('conversion', 'amount', { count: 4_000, rate: 3 }).amount).toBeCloseTo(120, 10);
  });

  it('gives ROAS as revenue per unit of spend', () => {
    expect(solveAdMetric('roas', 'rate', { amount: 2_000, count: 500 }).rate).toBe(4);
    expect(solveAdMetric('roas', 'amount', { count: 500, rate: 3 }).amount).toBe(1_500);
    expect(solveAdMetric('roas', 'count', { amount: 6_000, rate: 4 }).count).toBe(1_500);
  });

  it('refuses to divide by zero, naming the field', () => {
    expect(() => solveAdMetric('cpc', 'rate', { amount: 100, count: 0 })).toThrow('Number of clicks must be more than zero.');
    expect(() => solveAdMetric('cpm', 'count', { amount: 100, rate: 0 })).toThrow('Cost per 1,000 impressions must be more than zero.');
    expect(() => solveAdMetric('roas', 'rate', { amount: 100, count: 0 })).toThrow('Ad spend must be more than zero.');
  });

  it('refuses a missing input', () => {
    expect(() => solveAdMetric('ctr', 'rate', { amount: 5 })).toThrow('Number of impressions is missing.');
  });

  it('names its fields for the pages', () => {
    expect(AD_METRICS.ctr).toMatchObject({ amount: 'Number of clicks', count: 'Number of impressions', scale: 100 });
  });
});

describe('ROAS against the margin', () => {
  it('needs 1 / margin to break even', () => {
    expect(breakEvenRoas(25)).toBe(4);
    expect(breakEvenRoas(40)).toBe(2.5);
    expect(breakEvenRoas(100)).toBe(1);
  });

  it('refuses a margin of zero or below, or above 100', () => {
    expect(() => breakEvenRoas(0)).toThrow(/more than 0/);
    expect(() => breakEvenRoas(120)).toThrow(/at most 100/);
  });

  it('works out profit after ad spend from revenue, spend and margin', () => {
    expect(roasProfit(2_000, 500, 40)).toBe(300);
    expect(roasProfit(1_000, 500, 40)).toBe(-100);
  });
});
