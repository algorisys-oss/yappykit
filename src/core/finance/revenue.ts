/**
 * Revenue now, and a projection at a steady monthly growth rate.
 *
 * Month 1 is the current month at today's revenue; growth applies from month 2.
 * So "12 months at 5%" means 11 steps of growth, and the target solver counts
 * the same way, using the CAGR formula with months in place of years.
 */
import { cagr, growAt } from './cagr';

export interface ProjectionInput {
  /** Revenue in month 1. */
  monthly: number;
  growthPct: number;
  months: number;
}

export interface ProjectionMonth {
  month: number;
  revenue: number;
  cumulative: number;
}

export interface Projection {
  schedule: ProjectionMonth[];
  total: number;
  finalMonth: number;
}

export function projectRevenue(input: ProjectionInput): Projection {
  if (!(input.months >= 1)) throw new Error('Project at least 1 month.');
  const schedule: ProjectionMonth[] = [];
  let cumulative = 0;
  for (let m = 1; m <= input.months; m++) {
    const revenue = growAt(input.monthly, input.growthPct, m - 1);
    cumulative += revenue;
    schedule.push({ month: m, revenue, cumulative });
  }
  return { schedule, total: cumulative, finalMonth: schedule[schedule.length - 1]!.revenue };
}

/** The steady monthly growth (%) that takes month 1's revenue to `target` by month `months`. */
export function growthForTarget(monthly: number, target: number, months: number): number {
  if (!(months >= 2)) throw new Error('A growth target needs at least 2 months: month 1 is today.');
  return cagr(monthly, target, months - 1);
}
