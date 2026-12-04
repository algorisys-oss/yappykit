/**
 * Return on investment: the gain as a share of what went in. Given how long
 * the money was held, the annualized return is the CAGR between the two
 * values, so a 50% return over four years reads as the steady yearly rate it
 * equals rather than as 12.5% a year.
 */
import { cagr } from './cagr';

export interface RoiInput {
  invested: number;
  /** What the investment is worth now, or what it paid back in total. */
  returned: number;
  years?: number;
}

export interface RoiResult {
  gain: number;
  roiPct: number;
  /** Null when no holding time was given. */
  annualPct: number | null;
}

export function roi(input: RoiInput): RoiResult {
  if (!(input.invested > 0)) throw new Error('The amount invested must be more than 0.');
  const gain = input.returned - input.invested;
  const annualPct = input.years ? cagr(input.invested, input.returned, input.years) : null;
  return { gain, roiPct: (gain / input.invested) * 100, annualPct };
}
