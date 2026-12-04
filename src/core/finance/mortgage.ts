/**
 * A home loan described the way a buyer thinks of it: the price, the down
 * payment (an amount or a share of the price) and the term in years. The loan
 * is the price less the down payment, repaid by the same annuity as any loan
 * (./loan). Property tax and home insurance are yearly bills that lenders
 * often collect monthly with the payment, so a twelfth of each is added to
 * show the full monthly cost.
 */
import { amortize, type LoanResult } from './loan';

export interface MortgageInput {
  price: number;
  /** An amount, or a percent of the price when `downIsPct`. */
  down: number;
  downIsPct: boolean;
  years: number;
  /** Nominal yearly rate, in percent. */
  ratePct: number;
  taxYearly: number;
  insuranceYearly: number;
}

export interface MortgageResult extends LoanResult {
  loan: number;
  downAmount: number;
  downPct: number;
  monthlyTax: number;
  monthlyInsurance: number;
  /** The loan payment plus the monthly tax and insurance. */
  monthlyTotal: number;
}

export function mortgage(input: MortgageInput): MortgageResult {
  const downAmount = input.downIsPct ? (input.price * input.down) / 100 : input.down;
  const loan = input.price - downAmount;
  if (!(loan > 0)) throw new Error('The down payment covers the whole price, so there is nothing to borrow.');
  const result = amortize({ principal: loan, ratePct: input.ratePct, months: Math.round(input.years * 12), extra: 0 });
  const monthlyTax = input.taxYearly / 12;
  const monthlyInsurance = input.insuranceYearly / 12;
  return {
    ...result,
    loan,
    downAmount,
    downPct: (downAmount / input.price) * 100,
    monthlyTax,
    monthlyInsurance,
    monthlyTotal: result.payment + monthlyTax + monthlyInsurance,
  };
}
