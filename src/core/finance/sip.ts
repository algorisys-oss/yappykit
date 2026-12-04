/**
 * A SIP (systematic investment plan): the same sum invested every month.
 *
 * Indian fund houses quote SIP returns as an annuity due: each instalment is
 * invested at the start of its month and grows for that month too, so
 * FV = M × ((1 + i)^n − 1) / i × (1 + i), with i the yearly return / 12. That
 * is the convention used here, so the figure matches theirs.
 */

export interface SipInput {
  monthly: number;
  /** Expected yearly return, in percent. */
  ratePct: number;
  years: number;
}

export interface SipYear {
  year: number;
  invested: number;
  value: number;
}

export interface SipResult {
  value: number;
  invested: number;
  gain: number;
  schedule: SipYear[];
}

export function sipFutureValue(input: SipInput): SipResult {
  const i = input.ratePct / 1200;
  const months = Math.round(input.years * 12);
  let value = 0;
  const schedule: SipYear[] = [];
  for (let m = 1; m <= months; m++) {
    value = (value + input.monthly) * (1 + i);
    if (m % 12 === 0 || m === months) schedule.push({ year: Math.ceil(m / 12), invested: input.monthly * m, value });
  }
  const invested = input.monthly * months;
  return { value, invested, gain: value - invested, schedule };
}
