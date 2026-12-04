/**
 * Writes a parsed tree back out. Numbers are written from their raw text and
 * keys in their original order, so formatting or minifying never changes a
 * value, however large or precise.
 */
import { JsonNumber, JsonObject, parseJson, type JsonValue } from './parse';

/** indent: the string for one level ('  ', '    ', '\t'); '' writes it all on one line. */
export function printJson(v: JsonValue, indent = '  '): string {
  const parts: string[] = [];
  const nl = indent ? '\n' : '';
  const colon = indent ? ': ' : ':';
  const walk = (val: JsonValue, pad: string): void => {
    if (val === null) parts.push('null');
    else if (typeof val === 'boolean') parts.push(val ? 'true' : 'false');
    else if (typeof val === 'string') parts.push(JSON.stringify(val));
    else if (val instanceof JsonNumber) parts.push(val.raw);
    else if (Array.isArray(val)) {
      if (val.length === 0) return void parts.push('[]');
      const inner = pad + indent;
      parts.push('[');
      val.forEach((item, i) => {
        parts.push(i ? ',' + nl + inner : nl + inner);
        walk(item, inner);
      });
      parts.push(nl + pad + ']');
    } else if (val instanceof JsonObject) {
      if (val.entries.length === 0) return void parts.push('{}');
      const inner = pad + indent;
      parts.push('{');
      val.entries.forEach(([k, item], i) => {
        parts.push((i ? ',' + nl : nl) + inner + JSON.stringify(k) + colon);
        walk(item, inner);
      });
      parts.push(nl + pad + '}');
    }
  };
  walk(v, '');
  return parts.join('');
}

export function formatJson(text: string, opts: { indent?: string } = {}): string {
  return printJson(parseJson(text), opts.indent ?? '  ');
}

export function minifyJson(text: string): string {
  return printJson(parseJson(text), '');
}
