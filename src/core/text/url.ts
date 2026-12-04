import { DecodeError, bytesToText } from './decode-error';

/**
 * component: one value inside a URL (a query parameter, a path segment), so
 *   / ? & = # are escaped too. encodeURIComponent.
 * full: a whole URL, so the characters that give it structure are kept.
 *   encodeURI.
 */
export type UrlMode = 'component' | 'full';

export function encodeUrl(text: string, mode: UrlMode): string {
  return mode === 'component' ? encodeURIComponent(text) : encodeURI(text);
}

/** In full mode, escapes of these stay escaped: decoding them would change the URL's meaning. */
const RESERVED = new Set(';/?:@&=+$,#'.split('').map((c) => c.charCodeAt(0)));

export function decodeUrl(input: string, mode: UrlMode): string {
  // A form submits spaces as "+". encodeURIComponent never writes a bare "+",
  // so in a component one can only mean a space.
  const s = mode === 'component' ? input.replace(/\+/g, ' ') : input;

  let out = '';
  let i = 0;
  while (i < s.length) {
    if (s[i] !== '%') {
      out += s[i];
      i += 1;
      continue;
    }
    // A run of escapes is decoded as one, because one character can take up to four.
    const start = i;
    const bytes: number[] = [];
    while (s[i] === '%') {
      const hex = s.slice(i + 1, i + 3);
      if (!/^[0-9a-fA-F]{2}$/.test(hex)) {
        throw new DecodeError(
          `This is not valid URL encoding: "${s.slice(i, i + 3)}" at position ${i + 1} is not a percent sign followed by two hex digits.`,
        );
      }
      bytes.push(parseInt(hex, 16));
      i += 3;
    }
    let text: string;
    try {
      text = bytesToText(Uint8Array.from(bytes), 'URL encoding');
    } catch {
      throw new DecodeError(
        `This is not valid URL encoding: "${s.slice(start, i)}" at position ${start + 1} is not UTF-8. It may come from an old page that used Latin-1.`,
      );
    }
    if (mode === 'full') {
      // Put back the escapes of reserved characters, byte for byte as written.
      let j = start;
      for (const ch of text) {
        const width = new TextEncoder().encode(ch).length * 3;
        out += ch.length === 1 && RESERVED.has(ch.charCodeAt(0)) ? s.slice(j, j + width) : ch;
        j += width;
      }
    } else {
      out += text;
    }
  }
  return out;
}
