import { DecodeError, badCharacter, bytesToText, textToBytes } from './decode-error';

/** RFC 4648. No 0, 1, 8 or 9: they are too easy to misread as O, I, B and g. */
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function encodeBase32(text: string): string {
  const bytes = textToBytes(text);
  let out = '';
  let bits = 0;
  let value = 0;
  for (const b of bytes) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
  return out + '='.repeat((8 - (out.length % 8)) % 8);
}

const fail = (why: string): never => {
  throw new DecodeError(`This is not valid Base32: ${why}`);
};

export function decodeBase32(input: string): string {
  const bad = badCharacter(input.trim(), /[A-Za-z2-7=\s]/);
  if (bad) fail(`"${bad.char}" at position ${bad.position} is not in the Base32 alphabet (A to Z and 2 to 7).`);
  const s = input.replace(/\s+/g, '').toUpperCase();
  const body = s.replace(/=+$/, '');
  if (body.includes('=')) fail('"=" is padding and can only appear at the end.');
  // A group of 8 characters ends in one of these lengths; 1, 3 and 6 are impossible.
  if ([1, 3, 6].includes(body.length % 8)) {
    fail(`${body.length} characters cannot be Base32; some are missing or there are too many.`);
  }

  const bytes: number[] = [];
  let bits = 0;
  let value = 0;
  for (const c of body) {
    value = ((value << 5) | ALPHABET.indexOf(c)) & 0xfff;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return bytesToText(Uint8Array.from(bytes), 'Base32');
}
