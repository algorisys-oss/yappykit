/**
 * Reading and showing the numbers people type into the calculators.
 *
 * Every calculator funnels its fields through parseNumber, so the error a
 * person sees for "12abc" or a negative term reads the same on every page, and
 * names the field. The messages are shown as typed (CalcTool prints them).
 */

export interface NumberRules {
  min?: number;
  max?: number;
  integer?: boolean;
}

const NUMBER = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;

export function parseNumber(text: string, label: string, rules: NumberRules = {}): number {
  const cleaned = text.trim().replace(/[,\s_]/g, '');
  if (cleaned === '') throw new Error(`Enter a number for ${label}.`);
  if (!NUMBER.test(cleaned)) throw new Error(`"${text.trim()}" is not a number. Check ${label}.`);
  const n = Number(cleaned);
  if (!Number.isFinite(n)) throw new Error(`${label} is too large.`);
  if (rules.integer && !Number.isInteger(n)) throw new Error(`${label} must be a whole number.`);
  if (rules.min !== undefined && n < rules.min) throw new Error(`${label} must be at least ${formatNumber(rules.min)}.`);
  if (rules.max !== undefined && n > rules.max) throw new Error(`${label} must be at most ${formatNumber(rules.max)}.`);
  return n;
}

/** A field that may be left blank, which means `fallback`. */
export function parseOptional(text: string, label: string, fallback: number, rules: NumberRules = {}): number {
  return text.trim() === '' ? fallback : parseNumber(text, label, rules);
}

/** Grouped with commas, at most `digits` decimals, trailing zeros dropped. */
export function formatNumber(n: number, digits = 2): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}
