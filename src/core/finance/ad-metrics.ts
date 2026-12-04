/**
 * The ad metrics that are one division: CPC, CPM, CTR, conversion rate and ROAS.
 *
 * Each is rate = amount / count × scale (CPC is spend / clicks, CPM is spend /
 * impressions × 1,000, CTR is clicks / impressions × 100), so one solver can
 * work out whichever of the three a person is missing. That is what they come
 * with: "what CPC did I pay", but also "what budget buys 800 clicks".
 */

export interface AdMetric {
  /** What sits on top of the division, named as the page names its field. */
  amount: string;
  count: string;
  rate: string;
  scale: number;
}

export const AD_METRICS = {
  cpc: { amount: 'Ad spend', count: 'Number of clicks', rate: 'Cost per click', scale: 1 },
  cpm: { amount: 'Ad spend', count: 'Number of impressions', rate: 'Cost per 1,000 impressions', scale: 1000 },
  ctr: { amount: 'Number of clicks', count: 'Number of impressions', rate: 'Click-through rate', scale: 100 },
  conversion: { amount: 'Number of conversions', count: 'Number of visitors', rate: 'Conversion rate', scale: 100 },
  roas: { amount: 'Revenue', count: 'Ad spend', rate: 'ROAS', scale: 1 },
} as const satisfies Record<string, AdMetric>;

export type AdMetricKey = keyof typeof AD_METRICS;

export interface AdValues {
  amount: number;
  count: number;
  rate: number;
}

export type AdUnknown = keyof AdValues;

export function solveAdMetric(metric: AdMetricKey, find: AdUnknown, known: Partial<AdValues>): AdValues {
  const m: AdMetric = AD_METRICS[metric];
  const need = (part: AdUnknown): number => {
    const v = known[part];
    if (v === undefined || !Number.isFinite(v)) throw new Error(`${m[part]} is missing.`);
    return v;
  };
  const divisor = (part: AdUnknown): number => {
    const v = need(part);
    if (v <= 0) throw new Error(`${m[part]} must be more than zero.`);
    return v;
  };
  if (find === 'rate') {
    const count = divisor('count');
    const amount = need('amount');
    return { amount, count, rate: (amount / count) * m.scale };
  }
  if (find === 'amount') {
    const count = need('count');
    const rate = need('rate');
    return { amount: (rate * count) / m.scale, count, rate };
  }
  const rate = divisor('rate');
  const amount = need('amount');
  return { amount, count: (amount * m.scale) / rate, rate };
}

/**
 * The ROAS at which ad spend pays for itself: every unit of revenue keeps
 * margin% as gross profit, so spend is covered when revenue × margin = spend.
 */
export function breakEvenRoas(marginPct: number): number {
  if (!(marginPct > 0)) throw new Error('Profit margin must be more than 0%.');
  if (marginPct > 100) throw new Error('Profit margin must be at most 100%.');
  return 100 / marginPct;
}

/** Gross profit left after paying for the ads. */
export function roasProfit(revenue: number, spend: number, marginPct: number): number {
  return (revenue * marginPct) / 100 - spend;
}
