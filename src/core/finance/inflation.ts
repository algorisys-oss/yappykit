/**
 * Inflation compounds like interest, in the other direction for savers: a
 * price grows by (1 + r)^years, and a fixed sum buys 1 / (1 + r)^years as much.
 */

export function futureCost(amount: number, ratePct: number, years: number): number {
  return amount * (1 + ratePct / 100) ** years;
}

/** What `amount`, received `years` from now, is worth in today's money. */
export function purchasingPower(amount: number, ratePct: number, years: number): number {
  return amount / (1 + ratePct / 100) ** years;
}
