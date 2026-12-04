import { cryptoBytes, randomBelow, type RandomBytes } from './random';

/**
 * Random numeric PINs, and the patterns a guesser tries first.
 *
 * The patterns are information only. A random PIN of 1212 is exactly as
 * likely as 5830, but a person guessing tries 1212 early, so the page points
 * it out and leaves the choice to redraw with the visitor.
 */

export const PIN_MIN = 3;
export const PIN_MAX = 12;

export function generatePin(length: number, bytes: RandomBytes = cryptoBytes): string {
  if (!Number.isInteger(length) || length < PIN_MIN || length > PIN_MAX) {
    throw new RangeError(`A PIN here is ${PIN_MIN} to ${PIN_MAX} digits long.`);
  }
  let pin = '';
  for (let i = 0; i < length; i++) pin += String(randomBelow(10, bytes));
  return pin;
}

export function pinBits(length: number): number {
  return length * Math.log2(10);
}

export type PinPatternKind = 'repeated' | 'sequence' | 'pattern' | 'common' | 'year' | 'date';

export interface PinPattern {
  kind: PinPatternKind;
  note: string;
}

// The 20 most common 4-digit PINs in DataGenetics' 2012 analysis of 3.4
// million leaked PINs. Together they were over a quarter of the set.
const COMMON_4 = new Set([
  '1234', '1111', '0000', '1212', '7777', '1004', '2000', '4444', '2222', '6969',
  '9999', '3333', '5555', '6666', '1122', '1313', '8888', '4321', '2001', '1010',
]);

const DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const isDayMonth = (d: number, m: number) => m >= 1 && m <= 12 && d >= 1 && d <= DAYS[m - 1]!;

export function pinPatterns(pin: string): PinPattern[] {
  const out: PinPattern[] = [];
  const d = [...pin].map(Number);
  if (d.every((x) => x === d[0])) out.push({ kind: 'repeated', note: 'One digit repeated.' });
  const step = d[1]! - d[0]!;
  if ((step === 1 || step === -1) && d.every((x, i) => i === 0 || x - d[i - 1]! === step)) {
    out.push({ kind: 'sequence', note: step === 1 ? 'Digits counting up.' : 'Digits counting down.' });
  }
  // A block of 2 or more digits said again, as in 1212 or 123123. A single
  // digit repeated is already reported above.
  for (let size = 2; size <= pin.length / 2; size++) {
    if (pin.length % size === 0 && pin === pin.slice(0, size).repeat(pin.length / size)) {
      out.push({ kind: 'pattern', note: `The block ${pin.slice(0, size)} repeated.` });
      break;
    }
  }
  if (pin.length === 4) {
    if (COMMON_4.has(pin)) out.push({ kind: 'common', note: 'One of the 20 PINs people choose most often.' });
    const n = Number(pin);
    if (n >= 1900 && n <= 2029) out.push({ kind: 'year', note: 'Reads as a year.' });
    const a = Number(pin.slice(0, 2));
    const b = Number(pin.slice(2));
    if (isDayMonth(b, a) || isDayMonth(a, b)) out.push({ kind: 'date', note: 'Reads as a day and month.' });
  }
  return out;
}
