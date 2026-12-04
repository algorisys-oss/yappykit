/**
 * Input that cannot be decoded. The message is written for the person who
 * pasted it: it names the format, and where it can, the character and its
 * position (counted from 1, as a person counts).
 */
export class DecodeError extends Error {
  override name = 'DecodeError';
}

const utf8 = new TextDecoder('utf-8', { fatal: true });

/**
 * Bytes back to text. A decoder that printed U+FFFD for every bad byte would
 * hand back plausible-looking garbage for a pasted image; saying so is more
 * useful.
 */
export function bytesToText(bytes: Uint8Array, format: string): string {
  try {
    return utf8.decode(bytes);
  } catch {
    throw new DecodeError(
      `This ${format} decodes to ${bytes.length} bytes that are not UTF-8 text. It is probably a file, such as an image, rather than text.`,
    );
  }
}

export const textToBytes = (text: string): Uint8Array => new TextEncoder().encode(text);

/** The first character of `input` that `allowed` rejects, for an error message. */
export function badCharacter(input: string, allowed: RegExp): { char: string; position: number } | null {
  let i = 0;
  for (const char of input) {
    i += 1;
    if (!allowed.test(char)) return { char, position: i };
  }
  return null;
}
