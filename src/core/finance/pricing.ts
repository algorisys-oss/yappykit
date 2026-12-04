/**
 * Markup, margin and break-even: the pricing sums that get mixed up.
 *
 * Markup is profit measured against the cost; margin is the same profit
 * measured against the price. A 50% markup is therefore only a 33.3% margin,
 * and the two are kept in separate, named functions so no page can quietly use
 * one where it means the other.
 */

export interface Pricing {
  profit: number;
  /** Profit as a share of the price. */
  marginPct: number;
  /** Profit as a share of the cost; null when the cost is zero. */
  markupPct: number | null;
}

/** The selling price after adding `markupPct` to `cost`. */
export function priceForMarkup(cost: number, markupPct: number): number {
  if (markupPct < -100) throw new Error('A markup below -100% would make the price negative.');
  return cost * (1 + markupPct / 100);
}

/** Profit, margin and markup for one sale. */
export function pricing(cost: number, price: number): Pricing {
  if (!(price > 0)) throw new Error('The selling price must be more than 0 to have a margin.');
  const profit = price - cost;
  return {
    profit,
    marginPct: (profit / price) * 100,
    markupPct: cost > 0 ? (profit / cost) * 100 : null,
  };
}

/** The price that leaves `marginPct` of itself as profit over `cost`. */
export function priceForMargin(cost: number, marginPct: number): number {
  if (!(marginPct < 100)) throw new Error('The margin must be under 100%: the cost always takes some of the price.');
  return cost / (1 - marginPct / 100);
}

export function markupToMargin(markupPct: number): number {
  return (markupPct / (100 + markupPct)) * 100;
}

export function marginToMarkup(marginPct: number): number {
  if (!(marginPct < 100)) throw new Error('The margin must be under 100%: a 100% margin needs an infinite markup.');
  return (marginPct / (100 - marginPct)) * 100;
}

export interface BreakEvenInput {
  fixedCosts: number;
  price: number;
  variableCost: number;
  /** Profit wanted on top of covering the fixed costs. */
  targetProfit?: number;
}

export interface BreakEvenResult {
  /** What each unit sold puts towards the fixed costs. */
  contribution: number;
  contributionPct: number;
  exactUnits: number;
  /** Whole units: a fraction of a sale is not a sale, so this rounds up. */
  units: number;
  /** Revenue at the exact break-even point. */
  revenue: number;
}

export function breakEven(input: BreakEvenInput): BreakEvenResult {
  const contribution = input.price - input.variableCost;
  if (!(contribution > 0)) {
    throw new Error('The price must be above the variable cost per unit, or each sale adds to the loss and you never break even.');
  }
  const needed = input.fixedCosts + (input.targetProfit ?? 0);
  const exactUnits = needed / contribution;
  const contributionPct = (contribution / input.price) * 100;
  return {
    contribution,
    contributionPct,
    exactUnits,
    // The epsilon keeps 500.0000000001 from float noise at 500.
    units: Math.max(0, Math.ceil(exactUnits - 1e-9)),
    revenue: exactUnits * input.price,
  };
}
