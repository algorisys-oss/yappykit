/**
 * A loan repaid in equal monthly payments (an annuity), the same sum banks in
 * India call the EMI. Payment = P × i / (1 − (1 + i)^−n), with i the yearly
 * rate / 12. An optional extra payment goes straight to the principal each
 * month, so the loan ends early; the last payment is only what is left.
 */

export interface LoanInput {
  principal: number;
  /** Nominal yearly rate, in percent. */
  ratePct: number;
  months: number;
  /** Paid on top of the regular payment every month. */
  extra: number;
}

export interface LoanMonth {
  month: number;
  payment: number;
  interest: number;
  principal: number;
  balance: number;
}

export interface LoanResult {
  /** The regular monthly payment, without the extra. */
  payment: number;
  totalInterest: number;
  totalPaid: number;
  /** Months until paid off, fewer than the term when there is an extra payment. */
  months: number;
  schedule: LoanMonth[];
}

export function amortize(input: LoanInput): LoanResult {
  const i = input.ratePct / 1200;
  const n = input.months;
  const payment = i === 0 ? input.principal / n : (input.principal * i) / (1 - (1 + i) ** -n);

  const schedule: LoanMonth[] = [];
  let balance = input.principal;
  // A cent of float dust must not create an extra month.
  for (let m = 1; balance > 1e-7 && m <= n; m++) {
    const interest = balance * i;
    const due = Math.min(payment + input.extra, balance + interest);
    const principal = due - interest;
    balance -= principal;
    if (Math.abs(balance) < 1e-7) balance = 0;
    schedule.push({ month: m, payment: due, interest, principal, balance });
  }

  const totalPaid = schedule.reduce((s, m) => s + m.payment, 0);
  return { payment, totalInterest: totalPaid - input.principal, totalPaid, months: schedule.length, schedule };
}
