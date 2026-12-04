/**
 * Splitting a bill so the shares add up to it exactly.
 *
 * Dividing 100 by three gives 33.333…, and three people paying 33.33 leave a
 * cent short. allocate() works in the currency's smallest unit and hands the
 * leftover cents to the largest fractions, so the shares always sum to the
 * total. splitByOrder() charges each person for what they ordered and spreads
 * tax and tip in the same proportion, each column rounded the same way.
 */

const factor = (decimals: number) => 10 ** decimals;

/** Shares of `total` in proportion to `weights`, rounded to `decimals`, summing to `total` exactly. */
export function allocate(total: number, weights: readonly number[], decimals: number): number[] {
  const f = factor(decimals);
  const minor = Math.round(total * f);
  const sumW = weights.reduce((a, b) => a + b, 0);
  const w = sumW > 0 ? weights : weights.map(() => 1);
  const W = sumW > 0 ? sumW : weights.length;
  const raw = w.map((x) => (minor * x) / W);
  const base = raw.map((x) => Math.floor(x + 1e-9));
  let left = minor - base.reduce((a, b) => a + b, 0);
  // Largest fraction first; on a tie the earlier person pays the extra cent.
  const order = raw.map((x, i) => ({ i, frac: x - base[i]! })).sort((a, b) => b.frac - a.frac || a.i - b.i);
  for (const { i } of order) {
    if (left <= 0) break;
    base[i]! += 1;
    left--;
  }
  return base.map((n) => n / f);
}

const round = (x: number, decimals: number) => Math.round(x * factor(decimals)) / factor(decimals);

export interface EvenInput {
  bill: number;
  tipPct: number;
  people: number;
  decimals: number;
}

export interface EvenResult {
  tip: number;
  total: number;
  shares: number[];
}

export function splitEvenly(input: EvenInput): EvenResult {
  if (!(input.people >= 1 && Number.isInteger(input.people))) throw new Error('Split between at least one person.');
  const total = round(input.bill * (1 + input.tipPct / 100), input.decimals);
  return { tip: total - input.bill, total, shares: allocate(total, Array(input.people).fill(1), input.decimals) };
}

export interface OrderInput {
  /** What each person ordered for themselves, before tax and tip. */
  orders: readonly number[];
  /** Dishes everyone shared, split evenly between all of them. */
  shared: number;
  taxPct: number;
  /** Tip on the food before tax, which is how most tipping guides put it. */
  tipPct: number;
  decimals: number;
}

export interface PersonShare {
  food: number;
  tax: number;
  tip: number;
  total: number;
}

export interface OrderResult {
  food: number;
  tax: number;
  tip: number;
  total: number;
  people: PersonShare[];
}

export function splitByOrder(input: OrderInput): OrderResult {
  const n = input.orders.length;
  if (n < 1) throw new Error('Add at least one person.');
  if (input.orders.some((o) => o < 0) || input.shared < 0) throw new Error('An order cannot be below zero.');
  const d = input.decimals;
  const weights = input.orders.map((o) => o + input.shared / n);
  const food = round(weights.reduce((a, b) => a + b, 0), d);
  const tax = round((food * input.taxPct) / 100, d);
  const tip = round((food * input.tipPct) / 100, d);
  const foods = allocate(food, weights, d);
  const taxes = allocate(tax, weights, d);
  const tips = allocate(tip, weights, d);
  return {
    food,
    tax,
    tip,
    total: round(food + tax + tip, d),
    people: foods.map((f, i) => ({ food: f, tax: taxes[i]!, tip: tips[i]!, total: round(f + taxes[i]! + tips[i]!, d) })),
  };
}
