/**
 * The rule of 72 beside the exact answer. Money doubles when (1 + r)^t = 2, so
 * t = ln 2 / ln(1 + r) exactly; 72 / r is the mental shortcut, closest around 8%.
 */

export interface Doubling {
  estimate: number;
  exact: number;
}

export function doublingYears(ratePct: number): Doubling {
  if (!(ratePct > 0)) throw new Error('At a rate of 0% or less, money never doubles.');
  return { estimate: 72 / ratePct, exact: Math.log(2) / Math.log(1 + ratePct / 100) };
}

/** The yearly rate, in percent, that doubles money in `years`. */
export function doublingRate(years: number): Doubling {
  if (!(years > 0)) throw new Error('Years must be more than 0.');
  return { estimate: 72 / years, exact: (2 ** (1 / years) - 1) * 100 };
}
