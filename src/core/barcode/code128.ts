/**
 * Code 128 barcodes: any printable ASCII, packed as tightly as the standard
 * allows without asking the visitor which code set to use.
 *
 * Code set B carries one character per symbol; code set C carries two digits
 * per symbol. A run of digits long enough to pay for the switch (four at the
 * start or end, six in the middle) goes into C, and everything else stays in
 * B. That is the usual greedy plan from ISO/IEC 15417 Annex E, which gives the
 * shortest code for the inputs people actually type. Code set A (control
 * characters) is not used: nothing a person types into a text box needs it.
 */

/** Bar and space widths for symbol values 0 to 106, bar first. 106 is the stop. */
export const PATTERNS: readonly string[] = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
  '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
  '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
  '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
  '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
  '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
  '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
  '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
  '114131', '311141', '411131', '211412', '211214', '211232', '2331112',
];

const START_B = 104;
const START_C = 105;
const CODE_C = 99;
const CODE_B = 100;
const STOP = 106;

/** Past this, most handheld scanners struggle and the code is too wide for a label. */
export const CODE128_MAX = 80;

export interface Code128 {
  /** Symbol values, start to stop, check included. */
  values: number[];
  /** The code sets used, in order. */
  sets: Array<'B' | 'C'>;
  /** '1' for a dark module, '0' for a light one. No quiet zone. */
  modules: string;
}

const NAMES: Record<string, string> = { '\t': 'a tab', '\n': 'a line break', '\r': 'a line break' };

function digitRun(text: string, from: number): number {
  let n = 0;
  while (from + n < text.length && text.charCodeAt(from + n) >= 48 && text.charCodeAt(from + n) <= 57) n++;
  return n;
}

export function encodeCode128(text: string): Code128 {
  if (text === '') throw new Error('Type the text or number the barcode should hold.');
  if (text.length > CODE128_MAX) throw new Error(`This is ${text.length} characters. Code 128 stays readable up to about ${CODE128_MAX}; shorten it, or use a QR code.`);
  for (const ch of text) {
    const c = ch.codePointAt(0)!;
    if (c < 32 || c > 126)
      throw new Error(`Code 128 here takes letters, digits and symbols from plain ASCII. It cannot hold ${NAMES[ch] ?? `"${ch}"`}.`);
  }

  const values: number[] = [];
  const sets: Array<'B' | 'C'> = [];
  const lead = digitRun(text, 0);
  let set: 'B' | 'C' = (lead === text.length && lead % 2 === 0) || lead >= 4 ? 'C' : 'B';
  // An odd leading run goes B first, so the digits after it pair up in C.
  if (set === 'C' && lead % 2 === 1) set = 'B';
  values.push(set === 'C' ? START_C : START_B);
  sets.push(set);

  let i = 0;
  while (i < text.length) {
    if (set === 'C') {
      if (digitRun(text, i) >= 2) {
        values.push(Number(text.slice(i, i + 2)));
        i += 2;
        continue;
      }
      values.push(CODE_B);
      set = 'B';
      sets.push('B');
      continue;
    }
    const run = digitRun(text, i);
    const worth = (i === 0 && run >= 4) || (i + run === text.length && run >= 4) || run >= 6;
    if (worth) {
      if (run % 2 === 1) {
        values.push(text.charCodeAt(i) - 32);
        i++;
      }
      values.push(CODE_C);
      set = 'C';
      sets.push('C');
      continue;
    }
    values.push(text.charCodeAt(i) - 32);
    i++;
  }

  const check = values.reduce((sum, v, k) => sum + v * Math.max(1, k), 0) % 103;
  values.push(check, STOP);
  return { values, sets, modules: values.map(widthsToModules).join('') };
}

function widthsToModules(value: number): string {
  return [...PATTERNS[value]!].map((w, k) => (k % 2 === 0 ? '1' : '0').repeat(Number(w))).join('');
}
