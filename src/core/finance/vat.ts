/**
 * VAT (and GST, which is the same sum) added to a net price or taken out of a
 * gross one.
 *
 * Taking VAT out is a division, not a subtraction of the rate: 120 with 20%
 * VAT in it is 120 / 1.2 = 100 net, so the VAT is 20. Taking 20% of 120 gives
 * 24, which is the mistake this calculator exists to prevent.
 *
 * One figure is rounded to the currency's smallest unit and the other is the
 * difference, so net + VAT always equals the gross to the cent, as it must on
 * an invoice.
 */

export interface VatResult {
  net: number;
  vat: number;
  gross: number;
  ratePct: number;
  /** The part of the gross that is VAT, rate / (1 + rate): one sixth at 20%. */
  shareOfGross: number;
}

/**
 * Half away from zero, to `decimals` places. Going through 12 significant
 * digits first stops 0.015, stored as 0.01499999..., rounding down.
 */
function round(n: number, decimals: number): number {
  const f = 10 ** decimals;
  const scaled = Number((n * f).toPrecision(12));
  return (Math.sign(scaled) * Math.round(Math.abs(scaled))) / f;
}

/** Sums of already-rounded amounts, kept free of 0.1 + 0.2 tails. */
const tidy = (n: number, decimals: number) => Number(n.toFixed(decimals));

function checkRate(ratePct: number): void {
  if (!(ratePct >= 0 && ratePct <= 100)) throw new Error('The VAT rate must be between 0 and 100%.');
}

const share = (ratePct: number) => ratePct / (100 + ratePct);

export function addVat(net: number, ratePct: number, decimals = 2): VatResult {
  checkRate(ratePct);
  const vat = round((net * ratePct) / 100, decimals);
  return { net, vat, gross: tidy(net + vat, decimals), ratePct, shareOfGross: share(ratePct) };
}

export function removeVat(gross: number, ratePct: number, decimals = 2): VatResult {
  checkRate(ratePct);
  const net = round(gross / (1 + ratePct / 100), decimals);
  return { net, vat: tidy(gross - net, decimals), gross, ratePct, shareOfGross: share(ratePct) };
}
