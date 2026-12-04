import { describe, it, expect } from 'vitest';
import { escapeJsonString, unescapeJsonString } from './escape';

describe('escapeJsonString', () => {
  it('turns text into a JSON string literal', () => {
    expect(escapeJsonString('He said "hi"\n\tC:\\temp')).toBe('"He said \\"hi\\"\\n\\tC:\\\\temp"');
  });

  it('can leave off the outer quotes', () => {
    expect(escapeJsonString('a"b', { quotes: false })).toBe('a\\"b');
  });

  it('can write every non-ASCII character as \\u escapes, emoji as a surrogate pair', () => {
    expect(escapeJsonString('café 😀', { ascii: true })).toBe('"caf\\u00e9 \\ud83d\\ude00"');
    expect(escapeJsonString('café')).toBe('"café"');
  });

  it('round-trips through JSON.parse', () => {
    const s = 'line1\r\nline2\u0001  "q" \\ /';
    expect(JSON.parse(escapeJsonString(s))).toBe(s);
    expect(JSON.parse(escapeJsonString(s, { ascii: true }))).toBe(s);
  });
});

describe('unescapeJsonString', () => {
  it('reads a quoted literal', () => {
    expect(unescapeJsonString('"He said \\"hi\\"\\nBye"')).toBe('He said "hi"\nBye');
  });

  it('reads the inside of a literal without its quotes', () => {
    expect(unescapeJsonString('{\\"a\\":1,\\"b\\":\\"\\u00e9\\"}')).toBe('{"a":1,"b":"é"}');
  });

  it('decodes surrogate pairs', () => {
    expect(unescapeJsonString('\\ud83d\\ude00')).toBe('😀');
  });

  it('reports a bad escape with its column', () => {
    expect(() => unescapeJsonString('ab\\qc')).toThrow(/column 3: \\q is not a valid escape/);
    expect(() => unescapeJsonString('"x\\u12"')).toThrow(/four hex digits/);
    expect(() => unescapeJsonString('abc\\')).toThrow(/ends with a single backslash/);
    expect(() => unescapeJsonString('line one\nx\\q')).toThrow(/^Line 2, column 2: /);
  });
});
