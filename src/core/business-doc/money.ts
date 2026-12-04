/**
 * Money on the business documents, held in the currency's minor units.
 *
 * An invoice has to add up to the cent on paper, so amounts are integers
 * (cents, pence, paise; yen and won have none) read straight from the text the
 * visitor typed, never through a float. "19.99" becomes 1999 by moving the
 * decimal point in the string, so 0.1 + 0.2 never shows up as 0.30000000000000004.
 *
 * Quantities are thousandths (1.5 hours is 1500) and percentages are
 * thousandths of a percent (8.875% is 8875), which covers every sales-tax rate
 * in use without any rounding at entry.
 *
 * Display goes through core/calc/money, so amounts look the way the money
 * calculators show them. The PDF cannot draw every symbol, so printableMoney
 * switches to the ISO code (INR 1,234.56) instead of printing a "?".
 */
import { CURRENCIES, formatMoney } from '@core/calc/money';
import { printable } from './encode';

/** Above this, a line total times a tax rate could pass 2^53 and stop being exact. */
const MAX_MINOR = 10 ** 13;

function localeOf(code: string): string {
  return CURRENCIES.find((c) => c.code === code)?.locale ?? 'en-US';
}

/** Decimals the currency uses: 2 for most, 0 for JPY and KRW. */
export function minorDigits(code: string): number {
  return new Intl.NumberFormat(localeOf(code), { style: 'currency', currency: code }).resolvedOptions()
    .maximumFractionDigits ?? 2;
}

const DECIMAL = /^(\d*)(?:\.(\d*))?$/;

/**
 * A non-negative decimal as an integer scaled by 10^digits. Commas and spaces
 * are grouping, as on every calculator here (core/calc/number).
 */
function scaled(text: string, digits: number, label: string, what: string, tooMany: string): number {
  const cleaned = text.trim().replace(/[,\s_]/g, '');
  if (cleaned === '') throw new Error(`Enter ${what} for ${label}.`);
  const m = cleaned.match(DECIMAL);
  if (!m || (m[1] === '' && (m[2] ?? '') === '')) throw new Error(`"${text.trim()}" is not ${what}. Check ${label}.`);
  const frac = m[2] ?? '';
  if (frac.length > digits) throw new Error(tooMany);
  const n = Number((m[1] || '0') + frac.padEnd(digits, '0'));
  if (!Number.isSafeInteger(n)) throw new Error(`${label} is too large.`);
  return n;
}

export function parseAmount(text: string, code: string, label: string): number {
  const digits = minorDigits(code);
  const tooMany =
    digits === 0
      ? `${label}: ${code} amounts have no decimals.`
      : `${label}: ${code} amounts have at most ${digits} decimals.`;
  const n = scaled(text, digits, label, 'an amount', tooMany);
  if (n > MAX_MINOR) throw new Error(`${label} is too large.`);
  return n;
}

/** Thousandths: "1.5" is 1500. Must be more than zero. */
export function parseQuantity(text: string, label: string): number {
  const n = scaled(text, 3, label, 'a quantity', `${label} can have 3 decimals at most.`);
  if (n === 0) throw new Error(`${label} must be more than 0.`);
  if (n > 10 ** 12) throw new Error(`${label} is too large.`);
  return n;
}

/** Thousandths of a percent: "8.875" is 8875. Blank is 0; a trailing % is allowed. */
export function parsePercent(text: string, label: string): number {
  const t = text.trim().replace(/%$/, '');
  if (t.trim() === '') return 0;
  const n = scaled(t, 3, label, 'a percentage', `${label} can have 3 decimals at most.`);
  if (n > 100_000) throw new Error(`${label} must be at most 100%.`);
  return n;
}

/** For the screen: the currency's own symbol and grouping. */
export function formatMinor(minor: number, code: string): string {
  return formatMoney(minor / 10 ** minorDigits(code), code);
}

export interface PrintedMoney {
  text: string;
  /** True when the symbol could not be drawn and the ISO code stands in for it. */
  asCode: boolean;
}

/** For the PDF: the screen form when its symbol prints, else "INR 1,234.56". */
export function printableMoney(minor: number, code: string): PrintedMoney {
  const shown = printable(formatMinor(minor, code));
  if (shown.missing.length === 0) return { text: shown.text, asCode: false };
  const coded = new Intl.NumberFormat(localeOf(code), { style: 'currency', currency: code, currencyDisplay: 'code' })
    .format(minor / 10 ** minorDigits(code));
  return { text: printable(coded).text, asCode: true };
}

/** "20%", "8.875%": a rate in thousandths of a percent, as people write it. */
export function formatRate(rate: number): string {
  return `${(rate / 1000).toLocaleString('en-US', { maximumFractionDigits: 3 })}%`;
}
