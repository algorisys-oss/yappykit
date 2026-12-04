/**
 * Simple interest: I = P × r × t, interest on the principal alone, never on
 * interest already earned. Any three of the four values fix the fourth, so
 * each can be solved for.
 */

export type SimpleUnknown = 'interest' | 'principal' | 'rate' | 'years';

export interface SimpleValues {
  principal?: number;
  /** Yearly rate, in percent. */
  ratePct?: number;
  years?: number;
  interest?: number;
}

export interface SimpleResult {
  principal: number;
  ratePct: number;
  years: number;
  interest: number;
  /** Principal plus interest. */
  total: number;
}

export function solveSimpleInterest(unknown: SimpleUnknown, v: SimpleValues): SimpleResult {
  let { principal = 0, ratePct = 0, years = 0, interest = 0 } = v;
  const r = ratePct / 100;
  if (unknown === 'interest') interest = principal * r * years;
  else if (unknown === 'principal') {
    if (r * years === 0) throw new Error('The rate and the time must both be more than 0 to find the principal.');
    principal = interest / (r * years);
  } else if (unknown === 'rate') {
    if (principal * years === 0) throw new Error('The principal and the time must both be more than 0 to find the rate.');
    ratePct = (interest / (principal * years)) * 100;
  } else {
    if (principal * r === 0) throw new Error('The principal and the rate must both be more than 0 to find the time.');
    years = interest / (principal * r);
  }
  return { principal, ratePct, years, interest, total: principal + interest };
}
