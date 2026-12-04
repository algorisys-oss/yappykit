/**
 * A tip on a bill, split between people.
 *
 * With rounding on, each share is rounded UP to a whole amount, and the tip is
 * whatever that leaves over the bill, so nobody's share comes out short and the
 * person sees the tip they are really leaving.
 */

export interface SplitInput {
  bill: number;
  tipPct: number;
  people: number;
  roundUp: boolean;
}

export interface SplitResult {
  tip: number;
  total: number;
  perPerson: number;
  tipPerPerson: number;
  effectiveTipPct: number;
}

export function splitBill(input: SplitInput): SplitResult {
  if (!(input.people >= 1)) throw new Error('Split between at least one person.');
  const exact = (input.bill * (1 + input.tipPct / 100)) / input.people;
  const perPerson = input.roundUp ? Math.ceil(exact - 1e-9) : exact;
  const total = perPerson * input.people;
  const tip = total - input.bill;
  return {
    tip,
    total,
    perPerson,
    tipPerPerson: tip / input.people,
    effectiveTipPct: input.bill > 0 ? (tip / input.bill) * 100 : 0,
  };
}
