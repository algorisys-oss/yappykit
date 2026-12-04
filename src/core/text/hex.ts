import { DecodeError, bytesToText, textToBytes } from './decode-error';

export function encodeHex(text: string, opts: { separator?: string } = {}): string {
  return Array.from(textToBytes(text), (b) => b.toString(16).padStart(2, '0')).join(opts.separator ?? ' ');
}

/**
 * Hex back to text. Separators (spaces, commas, colons, line breaks) and the
 * 0x and \x prefixes are ignored, because hex is pasted out of debuggers, C
 * arrays and packet dumps, each with its own punctuation.
 */
export function decodeHex(input: string): string {
  let digits = '';
  for (let i = 0; i < input.length; i++) {
    const c = input[i]!;
    if (/[0-9a-fA-F]/.test(c)) {
      // The 0 of a 0x prefix is not a digit of the number.
      if (c === '0' && (input[i + 1] === 'x' || input[i + 1] === 'X') && !/[0-9a-fA-F]/.test(input[i - 1] ?? '')) {
        i += 1;
        continue;
      }
      digits += c;
    } else if (c === '\\' && (input[i + 1] === 'x' || input[i + 1] === 'X')) {
      i += 1;
    } else if (!/[\s,:;-]/.test(c)) {
      throw new DecodeError(`This is not valid hex: "${c}" at position ${i + 1} is not a hex digit (0 to 9, a to f).`);
    }
  }
  if (digits.length % 2 === 1) {
    throw new DecodeError(
      `This is not valid hex: it has ${digits.length} digits, and every byte takes two, so one is missing or one too many.`,
    );
  }
  const bytes = new Uint8Array(digits.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(digits.slice(i * 2, i * 2 + 2), 16);
  return bytesToText(bytes, 'hex');
}
