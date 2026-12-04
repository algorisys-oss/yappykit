/**
 * The two other averages people look for beside the arithmetic mean in
 * ./average. Both are only defined when every value is above 0, so either
 * both come back or neither does.
 *
 * The geometric mean is taken through logarithms, the mean of ln x raised back
 * with exp, because multiplying a long list first overflows to Infinity (three
 * values of 1e200) or underflows to 0.
 */

export interface OtherMeans {
  geometric: number | null;
  harmonic: number | null;
}

export function otherMeans(values: readonly number[]): OtherMeans {
  if (values.length === 0 || values.some((x) => !(x > 0))) return { geometric: null, harmonic: null };
  const n = values.length;
  const logs = values.reduce((s, x) => s + Math.log(x), 0);
  const reciprocals = values.reduce((s, x) => s + 1 / x, 0);
  return { geometric: Math.exp(logs / n), harmonic: n / reciprocals };
}
