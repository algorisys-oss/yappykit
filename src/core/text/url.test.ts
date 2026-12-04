import { describe, it, expect } from 'vitest';
import { encodeUrl, decodeUrl } from './url';
import { DecodeError } from './decode-error';

describe('URL encoding', () => {
  it('encodes a component, escaping the characters that would end it', () => {
    expect(encodeUrl('a b&c=d/é', 'component')).toBe('a%20b%26c%3Dd%2F%C3%A9');
  });

  it('encodes a full URL, keeping the characters that give it structure', () => {
    expect(encodeUrl('https://example.com/a path?q=café&x=1#top', 'full')).toBe(
      'https://example.com/a%20path?q=caf%C3%A9&x=1#top',
    );
  });

  it('decodes a component, reading + as a space as forms send it', () => {
    expect(decodeUrl('a%20b%26c%3Dd%2F%C3%A9', 'component')).toBe('a b&c=d/é');
    expect(decodeUrl('hello+world', 'component')).toBe('hello world');
    expect(decodeUrl('1%2B1', 'component')).toBe('1+1');
  });

  it('decodes a full URL without undoing escapes that change its meaning', () => {
    // %2F inside a path segment is not a slash; decodeURI keeps it.
    expect(decodeUrl('https://x.com/a%2Fb%20c', 'full')).toBe('https://x.com/a%2Fb c');
  });

  it('round-trips text', () => {
    for (const s of ['', 'café & crème', '😀 100%', 'a+b=c']) {
      expect(decodeUrl(encodeUrl(s, 'component'), 'component')).toBe(s);
    }
  });

  it('names a broken escape', () => {
    expect(() => decodeUrl('100%', 'component')).toThrow(DecodeError);
    expect(() => decodeUrl('100%', 'component')).toThrow(/This is not valid URL encoding: "%" at position 4/);
    expect(() => decodeUrl('a%zzb', 'full')).toThrow(/"%zz" at position 2/);
  });

  it('names escapes that are not UTF-8', () => {
    // %E9 is é in Latin-1, not in UTF-8.
    expect(() => decodeUrl('caf%E9', 'component')).toThrow(/not UTF-8/);
  });
});
