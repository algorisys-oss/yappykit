/**
 * The rate a freelancer has to charge, worked back from the income they want
 * to keep. Tax is taken as a flat share of profit, so the profit needed is
 * take-home / (1 − tax share); business costs come on top of that; and the
 * whole sum is earned only in billable hours, in the weeks not taken off.
 */

export interface FreelanceInput {
  /** What the person wants left each year after tax and costs. */
  takeHome: number;
  /** Yearly business costs: software, equipment, insurance, accounting. */
  costs: number;
  /** Share of profit paid in tax and social charges, in percent. */
  taxPct: number;
  billableHoursPerWeek: number;
  /** Holidays, sick days and quiet weeks, all unbilled. */
  weeksOff: number;
  /** Hours a client gets for one day rate. */
  dayHours: number;
}

export interface FreelanceResult {
  profit: number;
  tax: number;
  /** What must be invoiced in the year. */
  revenue: number;
  billableHours: number;
  hourly: number;
  daily: number;
}

export function freelanceRate(input: FreelanceInput): FreelanceResult {
  if (!(input.taxPct < 100)) throw new Error('The tax share must be below 100%.');
  const weeks = 52 - input.weeksOff;
  if (!(weeks > 0)) throw new Error('Weeks off must leave at least some weeks to work in the year.');
  const billableHours = input.billableHoursPerWeek * weeks;
  if (!(billableHours > 0)) throw new Error('Billable hours per week must be more than 0.');
  const profit = input.takeHome / (1 - input.taxPct / 100);
  const revenue = profit + input.costs;
  const hourly = revenue / billableHours;
  return { profit, tax: profit - input.takeHome, revenue, billableHours, hourly, daily: hourly * input.dayHours };
}
