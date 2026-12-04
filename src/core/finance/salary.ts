/**
 * The same pay stated per hour, day, week, month or year. Everything goes
 * through the yearly figure: a year has `weeksPerYear` paid weeks of
 * `daysPerWeek` days and `hoursPerWeek` hours, and a month is a twelfth of the
 * year (not four weeks, which would leave four weeks of the year unpaid).
 * Before tax and deductions.
 */

export type PayPeriod = 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface WorkWeek {
  hoursPerWeek: number;
  daysPerWeek: number;
  weeksPerYear: number;
}

export type PayTable = Record<PayPeriod, number>;

export function convertPay(amount: number, period: PayPeriod, w: WorkWeek): PayTable {
  if (!(w.hoursPerWeek > 0)) throw new Error('Hours per week must be more than 0.');
  if (!(w.daysPerWeek > 0)) throw new Error('Days per week must be more than 0.');
  if (!(w.weeksPerYear > 0)) throw new Error('Weeks per year must be more than 0.');
  const perYear: PayTable = {
    hourly: w.hoursPerWeek * w.weeksPerYear,
    daily: w.daysPerWeek * w.weeksPerYear,
    weekly: w.weeksPerYear,
    monthly: 12,
    yearly: 1,
  };
  const yearly = amount * perYear[period];
  return {
    hourly: yearly / perYear.hourly,
    daily: yearly / perYear.daily,
    weekly: yearly / perYear.weekly,
    monthly: yearly / 12,
    yearly,
  };
}
