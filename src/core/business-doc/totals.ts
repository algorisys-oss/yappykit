/**
 * The sums on an invoice, quote, receipt or credit note, exact to the minor unit.
 *
 * Every input is an integer (see ./money): quantity in thousandths, unit price
 * in minor units, discount and tax rate in thousandths of a percent. Products
 * run in BigInt and are rounded once, half away from zero, which is the
 * "commercial" rounding tax offices and accounting packages use. Nothing passes
 * through a float, so the PDF and the screen always agree to the cent.
 *
 * Prices are taken as excluding tax. Each line is quantity x unit price, less
 * its discount: that is the line's net amount, shown in the Amount column.
 *
 * TAX ROUNDING has two accepted methods, and they can differ by a cent:
 *   - 'document': add up the net amounts at each rate, then round the tax on
 *     each rate's total once. The EU VAT rules and most accounting software
 *     work this way, so it is the default.
 *   - 'line': round the tax on every line, then add the rounded amounts. Some
 *     tills and marketplaces do this, and UK VAT guidance allows either.
 * Either way the result is grouped into one band per rate, so the document can
 * show "VAT 20% on 410.00: 82.00" for each rate it uses.
 */

export interface LineItem {
  description: string;
  /** Thousandths: 1.5 is 1500. */
  quantity: number;
  /** Minor units of the document's currency. */
  unitPrice: number;
  /** Thousandths of a percent off the line: 12.5% is 12500. */
  discount: number;
  /** Thousandths of a percent: 20% is 20000. */
  taxRate: number;
}

export type TaxRounding = 'document' | 'line';

export interface LineResult {
  /** Quantity x unit price, rounded. */
  gross: number;
  discount: number;
  /** gross - discount: what the line charges before tax. */
  net: number;
  /** The line's own rounded tax. Only meaningful under 'line' rounding; 0 otherwise. */
  tax: number;
}

export interface TaxBand {
  rate: number;
  /** Net amount taxed at this rate. */
  net: number;
  tax: number;
}

export interface Totals {
  lines: LineResult[];
  /** Before discounts. */
  gross: number;
  discount: number;
  /** After discounts, before tax. */
  subtotal: number;
  /** One per rate used, highest rate first. */
  taxes: TaxBand[];
  tax: number;
  total: number;
}

/** n / d rounded half away from zero, for d > 0. */
function divRound(n: bigint, d: bigint): bigint {
  const q = n / d;
  const r = n % d;
  if (r === 0n) return q;
  const twice = (r < 0n ? -r : r) * 2n;
  if (twice < d) return q;
  return n < 0n ? q - 1n : q + 1n;
}

const THOUSAND = 1000n;
/** A rate in thousandths of a percent is a fraction of 100,000. */
const PER_RATE = 100_000n;

function safe(n: bigint): number {
  if (n > BigInt(Number.MAX_SAFE_INTEGER) || n < -BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error('These amounts are too large to add up exactly. Split the document into smaller ones.');
  }
  return Number(n);
}

export function computeTotals(items: readonly LineItem[], rounding: TaxRounding): Totals {
  const bands = new Map<number, { net: bigint; tax: bigint }>();
  let gross = 0n;
  let discount = 0n;

  const lines = items.map((item) => {
    const g = divRound(BigInt(item.quantity) * BigInt(item.unitPrice), THOUSAND);
    const d = divRound(g * BigInt(item.discount), PER_RATE);
    const net = g - d;
    const tax = rounding === 'line' ? divRound(net * BigInt(item.taxRate), PER_RATE) : 0n;
    gross += g;
    discount += d;
    const band = bands.get(item.taxRate) ?? { net: 0n, tax: 0n };
    band.net += net;
    band.tax += tax;
    bands.set(item.taxRate, band);
    return { gross: safe(g), discount: safe(d), net: safe(net), tax: safe(tax) };
  });

  const taxes = [...bands.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([rate, b]) => {
      const tax = rounding === 'line' ? b.tax : divRound(b.net * BigInt(rate), PER_RATE);
      return { rate, net: safe(b.net), tax: safe(tax) };
    });

  const subtotal = gross - discount;
  const tax = taxes.reduce((s, b) => s + BigInt(b.tax), 0n);
  return {
    lines,
    gross: safe(gross),
    discount: safe(discount),
    subtotal: safe(subtotal),
    taxes,
    tax: safe(tax),
    total: safe(subtotal + tax),
  };
}
