/**
 * Sales commission, flat or tiered.
 *
 * Tiers work like tax brackets: each rate is paid only on the slice of sales
 * inside its tier, so crossing a threshold never lowers what you earned below
 * it. (Some plans instead pay the top rate on every sale once a threshold is
 * hit; that is a different plan and is not what this computes.) A flat rate is
 * just one tier with no end.
 */

export interface Tier {
  /** Where this tier ends; Infinity for the last one. */
  upTo: number;
  ratePct: number;
}

export interface Band {
  from: number;
  upTo: number;
  ratePct: number;
  sales: number;
  commission: number;
}

export interface CommissionResult {
  bands: Band[];
  commission: number;
  total: number;
  /** Commission as a share of all sales. */
  effectivePct: number;
}

function check(tiers: readonly Tier[]): void {
  if (tiers.length === 0 || tiers[tiers.length - 1]!.upTo !== Infinity) {
    throw new Error('The last tier must have no end, so every sale falls in a tier.');
  }
  for (let i = 1; i < tiers.length; i++) {
    if (!(tiers[i]!.upTo > tiers[i - 1]!.upTo)) throw new Error('Each tier must end higher than the one before it.');
  }
}

export function commission(sales: number, tiers: readonly Tier[], basePay: number): CommissionResult {
  check(tiers);
  let from = 0;
  const bands = tiers.map((t) => {
    const inside = Math.max(0, Math.min(sales, t.upTo) - from);
    const band = { from, upTo: t.upTo, ratePct: t.ratePct, sales: inside, commission: (inside * t.ratePct) / 100 };
    from = t.upTo;
    return band;
  });
  const total = bands.reduce((s, b) => s + b.commission, 0);
  return { bands, commission: total, total: total + basePay, effectivePct: sales > 0 ? (total / sales) * 100 : 0 };
}

/** The sales that bring total earnings (base pay plus commission) to `goal`. */
export function salesForEarnings(tiers: readonly Tier[], goal: number, basePay: number): number {
  check(tiers);
  let left = goal - basePay;
  if (left <= 0) return 0;
  let from = 0;
  for (const t of tiers) {
    const rate = t.ratePct / 100;
    const most = (t.upTo - from) * rate;
    if (rate > 0 && left <= most) return from + left / rate;
    left -= most;
    from = t.upTo;
  }
  throw new Error('With these rates, no amount of sales reaches that goal.');
}
