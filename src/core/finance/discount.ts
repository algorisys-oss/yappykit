/**
 * Discounts, one or several.
 *
 * Stacked discounts multiply, they do not add: "20% off, then a further 10%"
 * takes 10% off the already reduced price, so the total is 28% off. Shops
 * advertise the stack because 30% is what people assume.
 */

export interface DiscountStep {
  pct: number;
  off: number;
  after: number;
}

export interface DiscountResult {
  final: number;
  saved: number;
  effectivePct: number;
  steps: DiscountStep[];
}

export function applyDiscounts(price: number, discounts: readonly number[]): DiscountResult {
  let now = price;
  const steps: DiscountStep[] = [];
  for (const pct of discounts) {
    if (!(pct >= 0 && pct <= 100)) throw new Error('A discount must be between 0 and 100%.');
    const off = now * (pct / 100);
    now -= off;
    steps.push({ pct, off, after: now });
  }
  const saved = price - now;
  return { final: now, saved, effectivePct: price > 0 ? (saved / price) * 100 : 0, steps };
}

/** The price before a discount, from the price after it. */
export function originalPrice(sale: number, pct: number): number {
  if (pct >= 100) throw new Error('With 100% off every price ends at zero, so the original cannot be worked out.');
  return sale / (1 - pct / 100);
}
