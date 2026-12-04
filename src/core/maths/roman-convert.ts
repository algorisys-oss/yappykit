/**
 * The Roman Numeral Converter's one box: digits go to a numeral, letters come
 * back as a number. The rules (1 to 3999, strict standard form) are roman.ts's.
 */
import { breakdown, fromRoman, toRoman } from './roman';

export interface RomanConversion {
  direction: 'to-roman' | 'from-roman';
  number: number;
  roman: string;
  /** The numeral's parts, largest first: 1994 is M + CM + XC + IV. */
  parts: [string, number][];
}

export function convertRoman(text: string): RomanConversion {
  const typed = text.trim();
  if (/^[\d,.\s]+$/.test(typed)) {
    const n = Number(typed.replace(/[,\s]/g, ''));
    return { direction: 'to-roman', number: n, roman: toRoman(n), parts: breakdown(n) };
  }
  const n = fromRoman(typed);
  return { direction: 'from-roman', number: n, roman: toRoman(n), parts: breakdown(n) };
}
