import { DecodeError } from './decode-error';

/**
 * brace: \u{1f600}, JavaScript since ES2015, also Rust and Swift.
 * pair: \ud83d\ude00, two UTF-16 halves, which is all JSON, Java and C# read.
 */
export type AstralStyle = 'brace' | 'pair';

const u4 = (n: number) => '\\u' + n.toString(16).padStart(4, '0');

export function encodeUnicodeEscapes(text: string, opts: { astral?: AstralStyle } = {}): string {
  let out = '';
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    if (ch === '\\') out += '\\\\';
    else if (cp < 0x80) out += ch;
    else if (cp <= 0xffff) out += u4(cp);
    else if (opts.astral === 'pair') out += u4(ch.charCodeAt(0)) + u4(ch.charCodeAt(1));
    else out += `\\u{${cp.toString(16)}}`;
  }
  return out;
}

const SIMPLE: Record<string, string> = {
  n: '\n',
  r: '\r',
  t: '\t',
  b: '\b',
  f: '\f',
  v: '\v',
  0: '\0',
  '"': '"',
  "'": "'",
  '\\': '\\',
  '/': '/',
};

const fail = (escape: string, at: number, why: string): never => {
  throw new DecodeError(`This is not a valid Unicode escape: "${escape}" at position ${at + 1} ${why}`);
};

const isHigh = (n: number) => n >= 0xd800 && n <= 0xdbff;
const isLow = (n: number) => n >= 0xdc00 && n <= 0xdfff;

/**
 * Escapes back to text: \uXXXX, \u{X...}, \xXX and the one-letter JS escapes.
 * An escape it does not know (\p in C:\path) is kept as written rather than
 * refused, because a backslash in pasted text is more often a path than a typo.
 */
export function decodeUnicodeEscapes(input: string): string {
  let out = '';
  /** Where an unpaired high surrogate came from, to report it if its other half never arrives. */
  let pending: { at: number; escape: string } | null = null;

  const unit = (n: number, at: number, escape: string) => {
    if (pending && !isLow(n)) fail(pending.escape, pending.at, 'is half of a pair, and the other half does not follow it.');
    if (isLow(n) && !pending) fail(escape, at, 'is half of a pair, and the other half does not come before it.');
    pending = isHigh(n) ? { at, escape } : null;
    out += String.fromCharCode(n);
  };
  const flush = () => {
    if (pending) fail(pending.escape, pending.at, 'is half of a pair, and the other half does not follow it.');
  };

  let i = 0;
  while (i < input.length) {
    const c = input[i]!;
    if (c !== '\\' || i + 1 >= input.length) {
      flush();
      out += c;
      i += 1;
      continue;
    }
    const kind = input[i + 1]!;
    if (kind === 'u' && input[i + 2] === '{') {
      const close = input.indexOf('}', i + 3);
      const hex = close < 0 ? input.slice(i + 3).match(/^[0-9a-fA-F]*/)![0] : input.slice(i + 3, close);
      const escape = close < 0 ? `\\u{${hex}` : input.slice(i, close + 1);
      if (close < 0) fail(escape, i, 'has no closing brace.');
      if (!/^[0-9a-fA-F]{1,6}$/.test(hex)) fail(escape, i, 'needs one to six hex digits between the braces.');
      const cp = parseInt(hex, 16);
      if (cp > 0x10ffff) fail(escape, i, 'is beyond U+10FFFF, the last code point Unicode has.');
      if (cp >= 0xd800 && cp <= 0xdfff) fail(escape, i, 'is a surrogate, which is not a character on its own.');
      flush();
      out += String.fromCodePoint(cp);
      i = close + 1;
    } else if (kind === 'u') {
      const escape = input.slice(i, i + 6);
      if (!/^\\u[0-9a-fA-F]{4}$/.test(escape)) fail(escape, i, 'needs exactly four hex digits after \\u.');
      unit(parseInt(escape.slice(2), 16), i, escape);
      i += 6;
    } else if (kind === 'x') {
      const escape = input.slice(i, i + 4);
      if (!/^\\x[0-9a-fA-F]{2}$/.test(escape)) fail(escape, i, 'needs exactly two hex digits after \\x.');
      flush();
      out += String.fromCharCode(parseInt(escape.slice(2), 16));
      i += 4;
    } else if (kind in SIMPLE) {
      flush();
      out += SIMPLE[kind];
      i += 2;
    } else {
      flush();
      out += c + kind;
      i += 2;
    }
  }
  flush();
  return out;
}
