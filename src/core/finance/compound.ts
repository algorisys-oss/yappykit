/**
 * Compound interest with optional monthly deposits.
 *
 * Interest is credited `perYear` times a year, but deposits arrive monthly, so
 * the two run on different clocks. The balance is stepped month by month at
 * the monthly rate equivalent to the nominal one, (1 + r/n)^(n/12) − 1, which
 * lands exactly on the textbook lump-sum figure for any n and treats a deposit
 * as earning from the month it arrives.
 */

export interface CompoundInput {
  principal: number;
  /** Nominal yearly rate, in percent. */
  ratePct: number;
  /** May be fractional; rounded to whole months. */
  years: number;
  /** Times interest is credited a year: 1, 4, 12, 365. */
  perYear: number;
  /** Deposited at the end of every month. */
  monthly: number;
}

export interface CompoundYear {
  year: number;
  deposited: number;
  interest: number;
  balance: number;
}

export interface CompoundResult {
  balance: number;
  deposited: number;
  interest: number;
  schedule: CompoundYear[];
}

export function compoundGrowth(input: CompoundInput): CompoundResult {
  const months = Math.round(input.years * 12);
  const r = input.ratePct / 100;
  const monthlyRate = (1 + r / input.perYear) ** (input.perYear / 12) - 1;

  let balance = input.principal;
  let deposited = input.principal;
  const schedule: CompoundYear[] = [];
  let yearDeposits = 0;
  let yearInterest = 0;

  for (let m = 1; m <= months; m++) {
    const earned = balance * monthlyRate;
    balance += earned + input.monthly;
    deposited += input.monthly;
    yearInterest += earned;
    yearDeposits += input.monthly;
    if (m % 12 === 0 || m === months) {
      schedule.push({ year: Math.ceil(m / 12), deposited: yearDeposits, interest: yearInterest, balance });
      yearDeposits = 0;
      yearInterest = 0;
    }
  }

  return { balance, deposited, interest: balance - deposited, schedule };
}
