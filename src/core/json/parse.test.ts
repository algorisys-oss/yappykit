import { describe, it, expect } from 'vitest';
import { JsonError, JsonNumber, JsonObject, MAX_JSON_CHARS, parseJson, toPlain } from './parse';

function fail(text: string): JsonError {
  try {
    parseJson(text);
  } catch (e) {
    if (e instanceof JsonError) return e;
    throw e;
  }
  throw new Error(`parsed without error: ${text}`);
}

describe('parseJson', () => {
  it('reads every kind of value, keeping key order and number text', () => {
    const v = parseJson('{"b": [1, 2.50, -3e2], "2": "x", "a": {"t": true, "f": false, "n": null}}');
    expect(v).toBeInstanceOf(JsonObject);
    const o = v as JsonObject;
    expect(o.entries.map(([k]) => k)).toEqual(['b', '2', 'a']);
    const arr = o.entries[0]![1] as JsonNumber[];
    expect(arr.map((n) => n.raw)).toEqual(['1', '2.50', '-3e2']);
    expect(toPlain(v)).toEqual({ b: [1, 2.5, -300], 2: 'x', a: { t: true, f: false, n: null } });
  });

  it('keeps numbers past 2^53 exactly as written', () => {
    const v = parseJson('{"id": 12345678901234567890}') as JsonObject;
    const n = v.entries[0]![1] as JsonNumber;
    expect(n.raw).toBe('12345678901234567890');
    expect(n.exact).toBe(false);
    expect(new JsonNumber('9007199254740993').exact).toBe(false);
    expect(new JsonNumber('9007199254740991').exact).toBe(true);
    expect(new JsonNumber('0.1').exact).toBe(true);
    expect(new JsonNumber('1.0000000000000000000001').exact).toBe(false);
  });

  it('decodes string escapes, including surrogate pairs', () => {
    expect(parseJson('"a\\n\\t\\"\\\\\\/\\u00e9\\ud83d\\ude00"')).toBe('a\n\t"\\/é😀');
  });

  it('keeps duplicate keys in order rather than dropping one silently', () => {
    const o = parseJson('{"a": 1, "a": 2}') as JsonObject;
    expect(o.entries.map(([k, v]) => [k, (v as JsonNumber).raw])).toEqual([['a', '1'], ['a', '2']]);
  });

  it('accepts a byte order mark and surrounding whitespace', () => {
    expect(parseJson('﻿  [ ]\n')).toEqual([]);
  });

  it('agrees with JSON.parse on a mixed document', () => {
    const text = JSON.stringify({ x: [1, { y: 'z ', w: [null, true, -0.5e-3] }], 'k k': '' });
    expect(toPlain(parseJson(text))).toEqual(JSON.parse(text));
  });
});

describe('parseJson errors: position and a plain explanation', () => {
  it('trailing comma, pointing at the comma', () => {
    const e = fail('{\n  "a": 1,\n}');
    expect([e.line, e.column]).toEqual([2, 9]);
    expect(e.reason).toMatch(/trailing comma/i);
    expect(e.message).toMatch(/^Line 2, column 9: /);
  });

  it('trailing comma in an array', () => {
    expect(fail('[1, 2, ]').reason).toMatch(/trailing comma/i);
  });

  it('single quotes, for a key and for a value', () => {
    expect(fail("{'a': 1}").reason).toMatch(/single quotes/i);
    expect(fail('{"a": \'b\'}').reason).toMatch(/single quotes/i);
  });

  it('comments, both kinds', () => {
    const e = fail('{\n  // id\n  "a": 1\n}');
    expect([e.line, e.column]).toEqual([2, 3]);
    expect(e.reason).toMatch(/comments/i);
    expect(fail('[1, /* two */ 2]').reason).toMatch(/comments/i);
  });

  it('unquoted keys', () => {
    expect(fail('{name: "Ada"}').reason).toMatch(/double quotes/i);
  });

  it('missing comma between items and between properties', () => {
    expect(fail('[1 2]').reason).toMatch(/missing comma/i);
    const e = fail('{"a": 1\n "b": 2}');
    expect(e.reason).toMatch(/missing comma/i);
    expect([e.line, e.column]).toEqual([2, 2]);
  });

  it('words JavaScript or Python allow but JSON does not', () => {
    expect(fail('[undefined]').reason).toMatch(/undefined/);
    expect(fail('[NaN]').reason).toMatch(/NaN/);
    expect(fail('[True]').reason).toMatch(/lowercase/i);
    expect(fail('[None]').reason).toMatch(/null/);
    expect(fail('[hello]').reason).toMatch(/double quotes/i);
  });

  it('numbers JSON does not allow', () => {
    expect(fail('[012]').reason).toMatch(/leading zero/i);
    expect(fail('[+1]').reason).toMatch(/plus/i);
    expect(fail('[.5]').reason).toMatch(/0\.5/);
    expect(fail('[1.]').reason).toMatch(/digit/i);
    expect(fail('[0x1F]').reason).toMatch(/hex/i);
  });

  it('strings: a raw line break, a bad escape, an unclosed string', () => {
    expect(fail('["a\nb"]').reason).toMatch(/\\n/);
    expect(fail('["a\\x41"]').reason).toMatch(/escape/i);
    expect(fail('["abc').reason).toMatch(/never closed/i);
  });

  it('input that ends early names the bracket left open', () => {
    const e = fail('{\n  "a": [1, 2\n');
    expect(e.reason).toMatch(/\[ opened on line 2/);
  });

  it('content after the value, and a colon written as =', () => {
    expect(fail('{"a": 1} {"b": 2}').reason).toMatch(/after the end/i);
    expect(fail('{"a" = 1}').reason).toMatch(/colon/i);
  });

  it('empty input', () => {
    expect(fail('   ').reason).toMatch(/empty/i);
  });

  it('nesting past the depth limit is refused, not a stack overflow', () => {
    expect(fail('['.repeat(5000) + ']'.repeat(5000)).reason).toMatch(/deep/i);
  });

  it('input past the size cap is refused with its size', () => {
    expect(fail(' '.repeat(MAX_JSON_CHARS + 1)).reason).toMatch(/MB/);
  });
});
