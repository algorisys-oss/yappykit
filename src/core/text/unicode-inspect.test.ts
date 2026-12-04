import { describe, it, expect } from 'vitest';
import { inspectText, textStats, fromCodePoints } from './unicode-inspect';
import { DecodeError } from './decode-error';

describe('inspectText', () => {
  it('describes each code point with its bytes', () => {
    const [c, e] = inspectText('cé');
    expect(c).toMatchObject({
      char: 'c', codePoint: 'U+0063', decimal: 99, name: 'Latin small letter c',
      category: 'Lowercase letter', utf8: '63', utf16: '0063',
    });
    expect(e).toMatchObject({ codePoint: 'U+00E9', decimal: 233, utf8: 'C3 A9', utf16: '00E9', category: 'Lowercase letter' });
  });

  it('shows the surrogate pair behind a character beyond U+FFFF', () => {
    const [smile] = inspectText('😀');
    expect(smile).toMatchObject({ codePoint: 'U+1F600', decimal: 128512, utf8: 'F0 9F 98 80', utf16: 'D83D DE00', category: 'Other symbol' });
  });

  it('names control characters, ASCII punctuation and the usual invisible suspects', () => {
    const names = inspectText('\n !\u00a0\u200b—A5').map((x) => x.name);
    expect(names).toEqual([
      'Line feed (LF)', 'Space', 'Exclamation mark', 'No-break space', 'Zero-width space', 'Em dash',
      'Latin capital letter A', 'Digit five',
    ]);
  });

  it('gives no name rather than a wrong one', () => {
    expect(inspectText('語')[0]!.name).toBeNull();
    expect(inspectText('語')[0]!.category).toBe('Other letter');
  });

  it('marks a combining accent, which joins the letter before it', () => {
    expect(inspectText('e\u0301')[1]).toMatchObject({ codePoint: 'U+0301', category: 'Nonspacing mark' });
  });
});

describe('textStats', () => {
  it('counts what people mean by "length" four ways', () => {
    expect(textStats('e\u0301👍🏽')).toEqual({ graphemes: 2, codePoints: 4, utf16: 6, utf8: 11 });
    expect(textStats('')).toEqual({ graphemes: 0, codePoints: 0, utf16: 0, utf8: 0 });
  });
});

describe('fromCodePoints', () => {
  it('reads U+, 0x, escapes, HTML references and decimal codes', () => {
    expect(fromCodePoints('U+0063 U+00E9')).toBe('cé');
    expect(fromCodePoints('0x48, 0x69')).toBe('Hi');
    expect(fromCodePoints('\\u{1F600} \\u0041')).toBe('😀A');
    expect(fromCodePoints('&#72;&#x69;')).toBe('Hi');
    expect(fromCodePoints('72 101 108 108 111')).toBe('Hello');
  });

  it('names the part it cannot read and refuses code points that do not exist', () => {
    expect(() => fromCodePoints('U+0063 zz')).toThrow(DecodeError);
    expect(() => fromCodePoints('U+0063 zz')).toThrow(/"zz"/);
    expect(() => fromCodePoints('U+110000')).toThrow(/beyond U\+10FFFF/);
    expect(() => fromCodePoints('U+D800')).toThrow(/surrogate/);
  });
});
