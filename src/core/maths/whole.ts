/**
 * Whole numbers of any size for the number-theory tools, with a cap. BigInt
 * keeps every digit, but its division grows with the square of the length, so
 * a pasted million-digit number would freeze the tab. 10,000 digits divide in
 * well under a millisecond.
 */
import { parseBigInt } from './modulo';

export const MAX_DIGITS = 10_000;
/** A list's text, so a list's total size stays near one capped number's. */
export const MAX_LIST_CHARS = 10_000;

export function readWhole(text: string, label: string): bigint {
  const digits = text.replace(/[^0-9]/g, '').length;
  if (digits > MAX_DIGITS) {
    throw new Error(`${label} has ${digits.toLocaleString('en')} digits. This tool takes whole numbers up to 10,000 digits.`);
  }
  return parseBigInt(text, label);
}

const WHOLE = /^[+-]?\d+$/;
const GROUPED = /^[+-]?\d{1,3}(,\d{3})+$/;

export function readWholeList(text: string): bigint[] {
  if (text.length > MAX_LIST_CHARS) {
    throw new Error(`That is ${text.length.toLocaleString('en')} characters. This tool takes up to 10,000 characters of numbers at a time.`);
  }
  return text
    .split(/[\s;]+/)
    .filter((t) => t !== '')
    .flatMap((t) => (GROUPED.test(t) ? [t.replace(/,/g, '')] : t.split(',')))
    .filter((t) => t !== '')
    .map((item, i) => {
      if (!WHOLE.test(item)) throw new Error(`"${item}" is not a whole number (item ${i + 1}).`);
      return BigInt(item);
    });
}
