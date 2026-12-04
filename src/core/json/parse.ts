/**
 * A JSON parser for the JSON tools, written instead of calling JSON.parse for
 * three reasons:
 *
 *   - Numbers keep the text they were written with. JSON.parse turns
 *     12345678901234567890 into 12345678901234567000, so a formatter built on
 *     it silently changes IDs. Here a number is a JsonNumber holding its raw text.
 *   - Objects keep their key order and their duplicate keys. A JavaScript
 *     object moves integer-like keys to the front and keeps only the last of
 *     two equal keys.
 *   - A mistake is reported with its line, column and a plain explanation of
 *     the usual causes (trailing comma, single quotes, comments), where
 *     JSON.parse gives a terse message that differs between browsers.
 *
 * It is one linear pass, so it runs on the main thread under MAX_JSON_CHARS.
 */
import { FormatError } from '../format/format-error';

/**
 * Measured on a laptop: 5 MB of typical API JSON takes about 0.15 s to parse
 * and 0.2 s to print on a cold page. A slow phone is several times slower, so
 * the cap is 2 MB, which keeps it well under a second. Past it the tools say
 * so rather than freezing the tab.
 */
export const MAX_JSON_CHARS = 2_000_000;

/** Deeper than any real document; past it recursion would overflow the stack. */
export const MAX_DEPTH = 1000;

export class JsonNumber {
  constructor(readonly raw: string) {}

  get value(): number {
    return Number(this.raw);
  }

  /** False when a JavaScript number cannot hold it as written (past 2^53, too many digits, out of range). */
  get exact(): boolean {
    const n = Number(this.raw);
    return Number.isFinite(n) && canonicalNumber(String(n)) === canonicalNumber(this.raw);
  }
}

export class JsonObject {
  constructor(readonly entries: [string, JsonValue][] = []) {}
}

export type JsonValue = null | boolean | string | JsonNumber | JsonValue[] | JsonObject;

/** A parse failure: `reason` is the plain explanation, `message` adds "Line L, column C: ". */
export class JsonError extends FormatError {
  override name = 'JsonError';
  constructor(
    readonly reason: string,
    line: number | null = null,
    column: number | null = null,
    readonly offset: number | null = null,
  ) {
    super(reason, line, column);
  }
}

/**
 * The same number written differently compares equal: 1.50, 1.5 and 15e-1 all
 * become "15e-1". -0 and 0 both become "0".
 */
export function canonicalNumber(raw: string): string {
  const m = /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(raw);
  if (!m) return raw;
  const frac = m[3] ?? '';
  let digits = (m[2]! + frac).replace(/^0+/, '');
  if (!digits) return '0';
  let exp = Number(m[4] ?? 0) - frac.length;
  const trimmed = digits.replace(/0+$/, '');
  exp += digits.length - trimmed.length;
  digits = trimmed;
  return `${m[1]}${digits}e${exp}`;
}

/** Input over the cap, as an error the tools show. */
export function checkJsonSize(text: string): void {
  if (text.length > MAX_JSON_CHARS) {
    const mb = (text.length / 1_000_000).toFixed(1);
    throw new JsonError(
      `That is ${mb} MB of text. This tool takes up to ${MAX_JSON_CHARS / 1_000_000} MB at a time, so the page stays responsive.`,
    );
  }
}

const NUMBER = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
const WORD = /[A-Za-z_$][\w$]*/y;
const ESCAPES: Record<string, string> = { '"': '"', '\\': '\\', '/': '/', b: '\b', f: '\f', n: '\n', r: '\r', t: '\t' };

const WORD_HINTS: Record<string, string> = {
  undefined: 'undefined is a JavaScript value, not JSON. Use null, or leave the property out.',
  NaN: 'NaN is not allowed in JSON. Use null, or write the value as a string.',
  Infinity: 'Infinity is not allowed in JSON. Use null, a very large number, or a string.',
  True: 'JSON writes true and false in lowercase. True and False are Python.',
  False: 'JSON writes true and false in lowercase. True and False are Python.',
  TRUE: 'JSON writes true and false in lowercase.',
  FALSE: 'JSON writes true and false in lowercase.',
  None: 'None is Python. JSON writes an empty value as null.',
  NULL: 'JSON writes null in lowercase.',
  Null: 'JSON writes null in lowercase.',
};

const describe = (ch: string) => (ch === '' ? 'the end of the input' : JSON.stringify(ch));

export function parseJson(text: string): JsonValue {
  checkJsonSize(text);
  return new Parser(text).run();
}

class Parser {
  private i = 0;
  private depth = 0;
  /** Where each open bracket is, so an early end can say which one is left open. */
  private open: number[] = [];

  constructor(private readonly s: string) {
    if (s.charCodeAt(0) === 0xfeff) this.i = 1;
  }

  run(): JsonValue {
    this.ws();
    if (this.i >= this.s.length) throw this.err('The input is empty. Paste some JSON first.', this.i);
    const v = this.value();
    this.ws();
    if (this.i < this.s.length) {
      const ch = this.s[this.i]!;
      const more = ch === '{' || ch === '['
        ? ' It looks like several JSON values one after another (as in JSON Lines). Wrap them in [ ] with commas between to make one array.'
        : ch === ',' ? ' A comma here means a second value follows; wrap them all in [ ] to make an array.' : '';
      throw this.err(`There is more after the end of the JSON value, starting with ${describe(ch)}.${more}`, this.i);
    }
    return v;
  }

  private err(reason: string, at: number): JsonError {
    let line = 1;
    let lineStart = 0;
    for (let k = this.s.indexOf('\n'); k !== -1 && k < at; k = this.s.indexOf('\n', k + 1)) {
      line++;
      lineStart = k + 1;
    }
    return new JsonError(reason, line, at - lineStart + 1, at);
  }

  private lineOf(at: number): number {
    let line = 1;
    for (let k = this.s.indexOf('\n'); k !== -1 && k < at; k = this.s.indexOf('\n', k + 1)) line++;
    return line;
  }

  private ws(): void {
    const s = this.s;
    let i = this.i;
    for (;;) {
      const c = s.charCodeAt(i);
      if (c === 32 || c === 10 || c === 13 || c === 9) i++;
      else break;
    }
    this.i = i;
  }

  private endedEarly(): JsonError {
    const at = this.open[this.open.length - 1];
    const what = at === undefined
      ? 'The JSON ends before the value is complete.'
      : `The JSON ends early: the ${this.s[at]} opened on line ${this.lineOf(at)} is never closed.`;
    return this.err(what, this.s.length);
  }

  /** A value was expected at this.i but something else is there; explain what. */
  private badValue(): JsonError {
    const s = this.s;
    const i = this.i;
    const ch = s[i] ?? '';
    if (ch === '') return this.endedEarly();
    if (ch === "'") return this.err('Strings need double quotes. JSON does not accept single quotes: write "text", not \'text\'.', i);
    if (ch === '/' && (s[i + 1] === '/' || s[i + 1] === '*'))
      return this.err('JSON does not allow comments (// or /* */). Delete the comment.', i);
    if (ch === '+') return this.err('A number cannot start with a plus sign. Delete the +.', i);
    if (ch === '.' && /\d/.test(s[i + 1] ?? '')) return this.err('A number cannot start with a dot. Write 0.5, not .5.', i);
    if (ch === '}' || ch === ']') return this.err(`Expected a value but found ${ch}.`, i);
    WORD.lastIndex = i;
    const word = WORD.exec(s)?.[0];
    if (word) {
      const hint = WORD_HINTS[word];
      if (hint) return this.err(hint, i);
      return this.err(`Text values need double quotes. Write "${word}", not ${word}.`, i);
    }
    return this.err(`Expected a value (text in double quotes, a number, true, false, null, { or [) but found ${describe(ch)}.`, i);
  }

  private value(): JsonValue {
    const s = this.s;
    const c = s[this.i];
    if (c === '{') return this.object();
    if (c === '[') return this.array();
    if (c === '"') return this.string();
    if (c === '-' || (c !== undefined && c >= '0' && c <= '9')) return this.number();
    if (s.startsWith('true', this.i) && !/[\w$]/.test(s[this.i + 4] ?? '')) {
      this.i += 4;
      return true;
    }
    if (s.startsWith('false', this.i) && !/[\w$]/.test(s[this.i + 5] ?? '')) {
      this.i += 5;
      return false;
    }
    if (s.startsWith('null', this.i) && !/[\w$]/.test(s[this.i + 4] ?? '')) {
      this.i += 4;
      return null;
    }
    throw this.badValue();
  }

  private enter(at: number): void {
    if (++this.depth > MAX_DEPTH) throw this.err(`The JSON is nested more than ${MAX_DEPTH.toLocaleString('en')} levels deep, which this tool does not handle.`, at);
    this.open.push(at);
  }

  private leave(): void {
    this.depth--;
    this.open.pop();
  }

  private trailingComma(comma: number, close: string): JsonError {
    return this.err(`Trailing comma: JSON does not allow a comma after the last item. Delete the comma before ${close}.`, comma);
  }

  private object(): JsonObject {
    const start = this.i;
    this.enter(start);
    this.i++;
    const entries: [string, JsonValue][] = [];
    this.ws();
    if (this.s[this.i] === '}') {
      this.i++;
      this.leave();
      return new JsonObject(entries);
    }
    let comma = -1;
    for (;;) {
      const ch = this.s[this.i] ?? '';
      if (ch !== '"') {
        if (ch === '}' && comma !== -1) throw this.trailingComma(comma, '}');
        if (ch === '') throw this.endedEarly();
        if (ch === "'") throw this.err('Property names need double quotes. JSON does not accept single quotes: write "name", not \'name\'.', this.i);
        if (ch === '/' && (this.s[this.i + 1] === '/' || this.s[this.i + 1] === '*'))
          throw this.err('JSON does not allow comments (// or /* */). Delete the comment.', this.i);
        WORD.lastIndex = this.i;
        const word = WORD.exec(this.s)?.[0];
        if (word) throw this.err(`Property names need double quotes. Write "${word}", not ${word}.`, this.i);
        throw this.err(`Expected a property name in double quotes but found ${describe(ch)}.`, this.i);
      }
      const key = this.string();
      this.ws();
      const sep = this.s[this.i] ?? '';
      if (sep !== ':') {
        if (sep === '') throw this.endedEarly();
        if (sep === '=') throw this.err('Use a colon between a property name and its value, not =.', this.i);
        throw this.err(`Expected a colon after the property name "${key}" but found ${describe(sep)}.`, this.i);
      }
      this.i++;
      this.ws();
      entries.push([key, this.value()]);
      this.ws();
      const next = this.s[this.i] ?? '';
      if (next === ',') {
        comma = this.i++;
        this.ws();
        continue;
      }
      if (next === '}') {
        this.i++;
        this.leave();
        return new JsonObject(entries);
      }
      if (next === '') throw this.endedEarly();
      if (next === '"') throw this.err('Missing comma: put a comma between one property and the next.', this.i);
      if (next === '/' && (this.s[this.i + 1] === '/' || this.s[this.i + 1] === '*'))
        throw this.err('JSON does not allow comments (// or /* */). Delete the comment.', this.i);
      throw this.err(`Expected a comma or } after the value of "${key}" but found ${describe(next)}.`, this.i);
    }
  }

  private array(): JsonValue[] {
    this.enter(this.i);
    this.i++;
    const items: JsonValue[] = [];
    this.ws();
    if (this.s[this.i] === ']') {
      this.i++;
      this.leave();
      return items;
    }
    let comma = -1;
    for (;;) {
      if (this.s[this.i] === ']' && comma !== -1) throw this.trailingComma(comma, ']');
      items.push(this.value());
      this.ws();
      const next = this.s[this.i] ?? '';
      if (next === ',') {
        comma = this.i++;
        this.ws();
        continue;
      }
      if (next === ']') {
        this.i++;
        this.leave();
        return items;
      }
      if (next === '') throw this.endedEarly();
      if (next === '/' && (this.s[this.i + 1] === '/' || this.s[this.i + 1] === '*'))
        throw this.err('JSON does not allow comments (// or /* */). Delete the comment.', this.i);
      if (next === '}') throw this.err('Found } where the array needs ] to close it.', this.i);
      if (next === ':') throw this.err('Found a colon inside an array. Name-value pairs belong in an object, between { and }.', this.i);
      throw this.err('Missing comma: put a comma between one item and the next.', this.i);
    }
  }

  private string(): string {
    const s = this.s;
    const start = this.i;
    let i = start + 1;
    let out = '';
    let chunk = i;
    for (;;) {
      if (i >= s.length) throw this.err('This string is never closed: it needs a " at the end.', start);
      const c = s.charCodeAt(i);
      if (c === 34) {
        out += s.slice(chunk, i);
        this.i = i + 1;
        return out;
      }
      if (c === 92) {
        out += s.slice(chunk, i);
        const e = s[i + 1] ?? '';
        if (e === 'u') {
          const hex = s.slice(i + 2, i + 6);
          if (!/^[0-9a-fA-F]{4}$/.test(hex)) throw this.err('\\u must be followed by four hex digits, as in \\u00e9.', i);
          out += String.fromCharCode(parseInt(hex, 16));
          i += 6;
        } else if (e in ESCAPES) {
          out += ESCAPES[e];
          i += 2;
        } else {
          if (e === '') throw this.err('This string is never closed: it needs a " at the end.', start);
          throw this.err(`\\${e} is not a valid escape in JSON. The allowed ones are \\" \\\\ \\/ \\b \\f \\n \\r \\t and \\u followed by four hex digits. For a literal backslash write \\\\.`, i);
        }
        chunk = i;
        continue;
      }
      if (c < 32) {
        const name = c === 10 ? 'A line break' : c === 13 ? 'A carriage return' : c === 9 ? 'A tab' : 'A control character';
        const esc = c === 10 ? '\\n' : c === 13 ? '\\r' : c === 9 ? '\\t' : `\\u${c.toString(16).padStart(4, '0')}`;
        throw this.err(`${name} inside a string must be written as ${esc}. A string cannot span lines in JSON.`, i);
      }
      i++;
    }
  }

  private number(): JsonNumber {
    const s = this.s;
    const start = this.i;
    NUMBER.lastIndex = start;
    const m = NUMBER.exec(s);
    const raw = m?.[0] ?? '';
    const end = start + raw.length;
    const after = s[end] ?? '';
    if (!raw || raw === '-') {
      if (s[start + 1] === '.') throw this.err('A number cannot start with a dot. Write -0.5, not -.5.', start);
      if (/[IN]/.test(s[start + 1] ?? '')) throw this.err('-Infinity and NaN are not allowed in JSON. Use null, or write the value as a string.', start);
      throw this.err('A minus sign must be followed by a digit.', start);
    }
    if ((raw === '0' || raw === '-0') && /[xXoObB]/.test(after)) throw this.err('JSON numbers are decimal only. Hex, octal and binary (0x, 0o, 0b) are not allowed; write the decimal value.', start);
    if (/^-?0$/.test(raw) && /\d/.test(after)) throw this.err('A number cannot have a leading zero, as in 012. Write 12, or put the value in quotes if the zero matters (a phone number or ZIP code).', start);
    if (after === '.') throw this.err('A decimal point must have a digit after it. Write 1.0 or 1, not 1.', end);
    if (after === 'e' || after === 'E') throw this.err('An exponent needs digits after the e, as in 1e5.', end);
    this.i = end;
    return new JsonNumber(raw);
  }
}

/** The tree as plain JavaScript values, for display and tests. Numbers lose their raw text here. */
export function toPlain(v: JsonValue): unknown {
  if (v instanceof JsonNumber) return v.value;
  if (Array.isArray(v)) return v.map(toPlain);
  if (v instanceof JsonObject) {
    const o: Record<string, unknown> = {};
    for (const [k, val] of v.entries) Object.defineProperty(o, k, { value: toPlain(val), enumerable: true, writable: true, configurable: true });
    return o;
  }
  return v;
}
