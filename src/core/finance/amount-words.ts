/**
 * Money amounts written out for cheques and invoices, in the international
 * system (thousand, million, billion) or the Indian one (lakh, crore).
 *
 * The international words come from core/maths/words; this module adds the
 * Indian grouping, the currency names and the three ways a cheque is written.
 * The amount stays a string: the paise in 0.29 must not become 28.999...
 */
import { numberToWords } from '../maths/words';

export type NumberSystem = 'international' | 'indian';
export type LetterCase = 'sentence' | 'title' | 'upper';

export interface AmountCurrency {
  code: string;
  label: string;
  major: [string, string];
  /** Empty for a currency with no coins in use (the yen). */
  minor: [string, string] | null;
  /** Indian cheques put the currency first: "Rupees ten only". */
  nameFirst?: boolean;
}

export const AMOUNT_CURRENCIES: readonly AmountCurrency[] = [
  { code: 'USD', label: 'US dollar', major: ['dollar', 'dollars'], minor: ['cent', 'cents'] },
  { code: 'EUR', label: 'Euro', major: ['euro', 'euros'], minor: ['cent', 'cents'] },
  { code: 'GBP', label: 'British pound', major: ['pound', 'pounds'], minor: ['penny', 'pence'] },
  { code: 'INR', label: 'Indian rupee', major: ['rupee', 'rupees'], minor: ['paisa', 'paise'], nameFirst: true },
  { code: 'CAD', label: 'Canadian dollar', major: ['dollar', 'dollars'], minor: ['cent', 'cents'] },
  { code: 'AUD', label: 'Australian dollar', major: ['dollar', 'dollars'], minor: ['cent', 'cents'] },
  { code: 'NZD', label: 'New Zealand dollar', major: ['dollar', 'dollars'], minor: ['cent', 'cents'] },
  { code: 'SGD', label: 'Singapore dollar', major: ['dollar', 'dollars'], minor: ['cent', 'cents'] },
  { code: 'AED', label: 'UAE dirham', major: ['dirham', 'dirhams'], minor: ['fils', 'fils'] },
  { code: 'ZAR', label: 'South African rand', major: ['rand', 'rand'], minor: ['cent', 'cents'] },
  { code: 'JPY', label: 'Japanese yen', major: ['yen', 'yen'], minor: null },
];

/** Under 10 trillion, or 10 lakh crore: past that the Indian words turn into "crore crore". */
const MAX_WHOLE_DIGITS = 13;

const LAKH = 100_000n;
const CRORE = 10_000_000n;

function indian(n: bigint, and: boolean): string {
  if (n < 1000n) return numberToWords(n.toString(), { and });
  const parts: string[] = [];
  const crore = n / CRORE;
  const lakh = (n % CRORE) / LAKH;
  const thousand = (n % LAKH) / 1000n;
  const rest = n % 1000n;
  // A hundred crore and up is counted in the same system: "one lakh crore".
  if (crore > 0n) parts.push(`${indian(crore, and)} crore`);
  if (lakh > 0n) parts.push(`${numberToWords(lakh.toString())} lakh`);
  if (thousand > 0n) parts.push(`${numberToWords(thousand.toString())} thousand`);
  if (rest > 0n) {
    if (and && rest < 100n) parts.push('and');
    parts.push(numberToWords(rest.toString(), { and }));
  }
  return parts.join(' ');
}

/** A whole number of digits, no separators, in words. */
export function wholeInWords(digits: string, system: NumberSystem, and = false): string {
  if (system === 'international') return numberToWords(digits, { and });
  const n = BigInt(digits);
  return n === 0n ? 'zero' : indian(n, and);
}

export interface AmountOptions {
  currency: string;
  system: NumberSystem;
  /** British style: "one hundred and five". */
  and?: boolean;
}

export interface AmountWords {
  /** "one thousand two hundred thirty-four dollars and fifty cents" */
  words: string;
  /** The US cheque line: "one thousand two hundred thirty-four and 50/100 dollars" */
  cheque: string;
  /** The words closed with "only", so nothing can be added after them. */
  only: string;
}

const plural = (n: bigint, [one, many]: [string, string]) => (n === 1n ? one : many);

export function amountInWords(input: string, opts: AmountOptions): AmountWords {
  const currency = AMOUNT_CURRENCIES.find((c) => c.code === opts.currency);
  if (!currency) throw new Error(`${opts.currency} is not one of the currencies this tool writes out.`);
  const cleaned = input.trim().replace(/[,\s_]/g, '');
  if (cleaned === '') throw new Error('Enter an amount.');
  if (/^-/.test(cleaned)) throw new Error('A cheque or invoice total cannot be negative.');
  const m = /^\+?(\d*)(?:\.(\d*))?$/.exec(cleaned);
  if (!m || (m[1] === '' && !m[2])) throw new Error(`"${input.trim()}" is not an amount.`);

  const wholeDigits = m[1]!.replace(/^0+/, '') || '0';
  if (wholeDigits.length > MAX_WHOLE_DIGITS) {
    throw new Error('That amount is too large: this tool writes amounts under 10 trillion (10 lakh crore).');
  }
  const fraction = (m[2] ?? '').replace(/0+$/, '');
  const places = currency.minor ? 2 : 0;
  if (fraction.length > places) {
    throw new Error(
      currency.minor
        ? `The ${currency.label.toLowerCase()} has 2 decimal places. Round the amount to the ${currency.minor[0]} first.`
        : `The ${currency.label.toLowerCase()} has no minor unit, so the amount must be a whole number.`,
    );
  }

  const whole = BigInt(wholeDigits);
  const minor = BigInt(fraction.padEnd(places, '0') || '0');
  const and = opts.and ?? false;
  const wholeWords = wholeInWords(wholeDigits, opts.system, and);
  const major = plural(whole, currency.major);
  const minorWords = currency.minor && minor > 0n ? `${wholeInWords(minor.toString(), 'international')} ${plural(minor, currency.minor)}` : '';

  let words: string;
  if (whole === 0n && minorWords) words = minorWords;
  else words = `${wholeWords} ${major}${minorWords ? ` and ${minorWords}` : ''}`;

  const cheque = currency.minor ? `${wholeWords} and ${minor.toString().padStart(2, '0')}/100 ${currency.major[1]}` : `${wholeWords} ${major}`;

  let only: string;
  if (currency.nameFirst) {
    const lead = whole === 0n && minorWords ? minorWords : `${major} ${wholeWords}${minorWords ? ` and ${minorWords}` : ''}`;
    only = `${lead} only`;
  } else only = `${words} only`;

  return { words, cheque, only };
}

/** Title case capitalises after a hyphen too, as cheque books print "Twenty-One". */
export function setCase(text: string, letterCase: LetterCase): string {
  if (letterCase === 'upper') return text.toUpperCase();
  if (letterCase === 'title') return text.replace(/(^|[\s-])([a-z])/g, (_, sep: string, ch: string) => sep + ch.toUpperCase());
  return text.charAt(0).toUpperCase() + text.slice(1);
}
