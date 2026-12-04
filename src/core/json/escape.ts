/**
 * Text to a JSON string literal and back. Both are one linear pass, so they
 * run on the main thread under the shared JSON input cap.
 */
import { checkJsonSize, JsonError } from './parse';

const ESCAPES: Record<string, string> = { '"': '"', '\\': '\\', '/': '/', b: '\b', f: '\f', n: '\n', r: '\r', t: '\t' };

export function escapeJsonString(text: string, opts: { quotes?: boolean; ascii?: boolean } = {}): string {
  checkJsonSize(text);
  let out = JSON.stringify(text);
  // JSON.stringify works in UTF-16 code units, so an emoji comes out as its two surrogate escapes, which every JSON parser joins back.
  if (opts.ascii) out = out.replace(/[^\x00-\x7f]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  return opts.quotes === false ? out.slice(1, -1) : out;
}

/**
 * Accepts a whole literal ("…") or just its inside. Outside quotes a bare "
 * is kept as it is, since text copied out of a log often has them.
 */
export function unescapeJsonString(text: string): string {
  checkJsonSize(text);
  const trimmed = text.trim();
  const quoted = trimmed.length >= 2 && trimmed.startsWith('"') && trimmed.endsWith('"');
  const offset = quoted ? text.indexOf('"') + 1 : 0;
  const s = quoted ? trimmed.slice(1, -1) : text;
  let out = '';
  let chunk = 0;
  for (let i = s.indexOf('\\'); i !== -1; i = s.indexOf('\\', chunk)) {
    out += s.slice(chunk, i);
    const e = s[i + 1];
    const at = offset + i;
    const fail = (reason: string) => {
      const lineStart = text.lastIndexOf('\n', at - 1) + 1;
      return new JsonError(reason, text.slice(0, at).split('\n').length, at - lineStart + 1, at);
    };
    if (e === undefined) throw fail('The text ends with a single backslash. Write \\\\ for a literal backslash.');
    if (e === 'u') {
      const hex = s.slice(i + 2, i + 6);
      if (!/^[0-9a-fA-F]{4}$/.test(hex)) throw fail('\\u must be followed by four hex digits, as in \\u00e9.');
      out += String.fromCharCode(parseInt(hex, 16));
      chunk = i + 6;
    } else if (e in ESCAPES) {
      out += ESCAPES[e];
      chunk = i + 2;
    } else {
      throw fail(`\\${e} is not a valid escape in JSON. The allowed ones are \\" \\\\ \\/ \\b \\f \\n \\r \\t and \\u followed by four hex digits.`);
    }
  }
  return out + s.slice(chunk);
}
