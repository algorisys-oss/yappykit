/**
 * Numbers written out in English words, on the short scale (a billion is
 * 10^9), up to the vigintillions (10^66 − 1).
 *
 * The input stays a string throughout: a 60-digit number, or 0.1, would not
 * survive a trip through a JavaScript number.
 */

export interface WordsOptions {
  /** British style: "one hundred and one". */
  and?: boolean;
}

const ONES = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const SCALES = [
  '', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion',
  'septillion', 'octillion', 'nonillion', 'decillion', 'undecillion', 'duodecillion', 'tredecillion',
  'quattuordecillion', 'quindecillion', 'sexdecillion', 'septendecillion', 'octodecillion',
  'novemdecillion', 'vigintillion',
];
const MAX_DIGITS = SCALES.length * 3;
const TOO_LARGE = 'That number is too large: the words stop at vigintillion, so it must be under 10^66.';

interface Decimal {
  negative: boolean;
  /** No leading zeros; "0" for zero. */
  whole: string;
  fraction: string;
}

function parseDecimal(text: string): Decimal {
  const cleaned = text.trim().replace(/[,\s_]/g, '');
  if (cleaned === '') throw new Error('Enter a number.');
  const m = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(cleaned);
  if (!m || (m[2] === '' && !m[3])) throw new Error(`"${text.trim()}" is not a number.`);
  const whole = m[2]!.replace(/^0+/, '') || '0';
  if (whole.length > MAX_DIGITS) throw new Error(TOO_LARGE);
  return { negative: m[1] === '-', whole, fraction: m[3] ?? '' };
}

function underThousand(n: number, and: boolean): string {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const parts: string[] = [];
  if (hundreds > 0) parts.push(`${ONES[hundreds]} hundred`);
  if (rest > 0) {
    if (hundreds > 0 && and) parts.push('and');
    const tens = Math.floor(rest / 10);
    parts.push(rest < 20 ? ONES[rest]! : TENS[tens]! + (rest % 10 ? `-${ONES[rest % 10]}` : ''));
  }
  return parts.join(' ');
}

function wholeWords(digits: string, and: boolean): string {
  if (digits === '0') return 'zero';
  const groups: number[] = [];
  for (let end = digits.length; end > 0; end -= 3) groups.unshift(Number(digits.slice(Math.max(0, end - 3), end)));
  const parts: string[] = [];
  groups.forEach((g, i) => {
    if (g === 0) return;
    const scale = SCALES[groups.length - 1 - i]!;
    const isLast = i === groups.length - 1;
    if (isLast && and && g < 100 && parts.length > 0) parts.push('and');
    parts.push(underThousand(g, and) + (scale ? ` ${scale}` : ''));
  });
  return parts.join(' ');
}

/** Digits after the point are read one by one: 3.14 is "three point one four". */
export function numberToWords(text: string, options: WordsOptions = {}): string {
  const d = parseDecimal(text);
  let words = wholeWords(d.whole, options.and ?? false);
  if (d.fraction !== '') words += ' point ' + [...d.fraction].map((ch) => ONES[Number(ch)]).join(' ');
  const isZero = d.whole === '0' && !/[1-9]/.test(d.fraction);
  return d.negative && !isZero ? `minus ${words}` : words;
}

/** "One hundred twenty-three and 45/100", rounded half up to the cent. */
export function chequeWords(text: string): string {
  const d = parseDecimal(text);
  if (d.negative && (d.whole !== '0' || /[1-9]/.test(d.fraction))) {
    throw new Error('A cheque cannot be written for a negative amount.');
  }
  const cents = BigInt(d.whole) * 100n + BigInt(d.fraction.slice(0, 2).padEnd(2, '0'))
    + (Number(d.fraction[2] ?? '0') >= 5 ? 1n : 0n);
  const whole = (cents / 100n).toString();
  if (whole.length > MAX_DIGITS) throw new Error(TOO_LARGE);
  const words = wholeWords(whole, false);
  const fraction = (cents % 100n).toString().padStart(2, '0');
  return `${words[0]!.toUpperCase()}${words.slice(1)} and ${fraction}/100`;
}
