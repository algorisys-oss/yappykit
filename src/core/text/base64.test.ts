import { describe, it, expect } from 'vitest';
import { encodeBase64, decodeBase64 } from './base64';
import { DecodeError } from './decode-error';

describe('Base64', () => {
  it('encodes ASCII exactly as btoa does', () => {
    expect(encodeBase64('Hello, world')).toBe(btoa('Hello, world'));
    expect(encodeBase64('')).toBe('');
  });

  it('encodes text as UTF-8 bytes, so non-Latin text survives', () => {
    // é is two UTF-8 bytes, C3 A9: btoa would throw on it.
    expect(encodeBase64('café')).toBe('Y2Fmw6k=');
    expect(encodeBase64('日本')).toBe('5pel5pys');
    expect(encodeBase64('😀')).toBe('8J+YgA==');
  });

  it('writes the URL-safe alphabet without padding on request', () => {
    expect(encodeBase64('😀', { urlSafe: true })).toBe('8J-YgA');
    expect(encodeBase64('??>', { urlSafe: true })).toBe('Pz8-');
  });

  it('round-trips any text', () => {
    for (const s of ['', 'a', 'ab', 'abc', 'café', '😀 and 日本', 'line1\nline2\t']) {
      expect(decodeBase64(encodeBase64(s))).toBe(s);
      expect(decodeBase64(encodeBase64(s, { urlSafe: true }))).toBe(s);
    }
  });

  it('accepts missing padding, line breaks, the URL-safe alphabet and a data URL', () => {
    expect(decodeBase64('Y2Fmw6k')).toBe('café');
    expect(decodeBase64('Y2Fm\nw6k=\n')).toBe('café');
    expect(decodeBase64('8J-YgA')).toBe('😀');
    expect(decodeBase64('data:text/plain;base64,Y2Fmw6k=')).toBe('café');
  });

  it('names the character that is not Base64', () => {
    expect(() => decodeBase64('Y2F%w6k=')).toThrow(DecodeError);
    expect(() => decodeBase64('Y2F%w6k=')).toThrow(/This is not valid Base64: "%" at position 4/);
  });

  it('rejects a length no Base64 can have', () => {
    expect(() => decodeBase64('Y2Fmw')).toThrow(/This is not valid Base64: .*5 characters/);
  });

  it('rejects padding in the middle', () => {
    expect(() => decodeBase64('Y2==Fmw6')).toThrow(/This is not valid Base64: .*"="/);
  });

  it('says so when the bytes are not text, rather than printing garbage', () => {
    // FF D8 FF: the start of a JPEG.
    expect(() => decodeBase64('/9j/')).toThrow(/not UTF-8 text/);
  });
});
