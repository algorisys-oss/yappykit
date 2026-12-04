/**
 * Text as the bits or octal digits of its UTF-8 bytes, and back.
 *
 * Bytes rather than characters, because that is what a computer stores and
 * what a lesson or a puzzle that hands you "01001000 01101001" means. One
 * linear pass each way: a million characters take a fraction of a second, so
 * the cap below keeps the page responsive on a slow phone and says so past it.
 */
import { DecodeError, bytesToText, textToBytes } from './decode-error';

export const MAX_BYTE_TEXT_CHARS = 1_000_000;

interface Radix {
  name: string;
  base: 2 | 8;
  /** Digits that write one byte: 8 bits, or 3 octal digits (377 is 255). */
  width: number;
  digit: RegExp;
  unit: [string, string];
}

const BINARY: Radix = { name: 'binary', base: 2, width: 8, digit: /[01]/, unit: ['bit', 'bits'] };
const OCTAL: Radix = { name: 'octal', base: 8, width: 3, digit: /[0-7]/, unit: ['digit', 'digits'] };

function guard(text: string): void {
  if (text.length > MAX_BYTE_TEXT_CHARS) {
    throw new Error(
      `That is ${text.length.toLocaleString('en')} characters. This tool takes up to ${MAX_BYTE_TEXT_CHARS.toLocaleString('en')} characters at a time: split it and convert it in parts.`,
    );
  }
}

function encode(text: string, r: Radix, separator: string): string {
  guard(text);
  return Array.from(textToBytes(text), (b) => b.toString(r.base).padStart(r.width, '0')).join(separator);
}

/**
 * Separated groups may be short (a leading zero dropped), because people type
 * "1001000". An unbroken run has nothing to mark where a byte ends, so it must
 * be a whole number of bytes.
 */
function decode(input: string, r: Radix): string {
  guard(input);
  const groups: string[] = [];
  let current = '';
  let position = 0;
  for (const c of input) {
    position += 1;
    if (r.digit.test(c)) current += c;
    else if (/[\s,;]/.test(c)) {
      if (current) groups.push(current);
      current = '';
    } else {
      throw new DecodeError(`This is not valid ${r.name}: "${c}" at position ${position} is not a ${r.name} digit.`);
    }
  }
  if (current) groups.push(current);

  const plural = (n: number) => `${n} ${n === 1 ? r.unit[0] : r.unit[1]}`;
  let byteGroups = groups;
  if (groups.length === 1) {
    const run = groups[0]!;
    if (run.length % r.width !== 0) {
      throw new DecodeError(
        `This is not valid ${r.name}: it is one run of ${plural(run.length)}, and every byte takes ${r.width}, so some are missing or there are too many. Put a space between bytes if they are shorter.`,
      );
    }
    byteGroups = run.match(new RegExp(`.{${r.width}}`, 'g')) ?? [];
  }

  const bytes = new Uint8Array(byteGroups.length);
  byteGroups.forEach((g, i) => {
    if (g.length > r.width) {
      throw new DecodeError(`This is not valid ${r.name}: "${g}" has ${plural(g.length)}, and a byte has at most ${r.width}.`);
    }
    const value = parseInt(g, r.base);
    if (value > 255) throw new DecodeError(`This is not valid ${r.name}: ${g} is more than 377, the largest byte.`);
    bytes[i] = value;
  });
  return bytesToText(bytes, r.name);
}

export const encodeBinary = (text: string, opts: { separator?: string } = {}) => encode(text, BINARY, opts.separator ?? ' ');
export const decodeBinary = (input: string) => decode(input, BINARY);
export const encodeOctal = (text: string, opts: { separator?: string } = {}) => encode(text, OCTAL, opts.separator ?? ' ');
export const decodeOctal = (input: string) => decode(input, OCTAL);
