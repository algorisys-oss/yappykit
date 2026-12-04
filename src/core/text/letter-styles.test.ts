import { describe, it, expect } from 'vitest';
import { MAX_ALL_CHARS, MAX_STYLE_CHARS, STYLES, styleAll, styleText, type LetterStyle } from './letter-styles';
import { toPlainLetters } from './capped';

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';
const ALL = UPPER + LOWER;

const unassigned = /\p{Cn}/u;

// Letters that are their own upside-down twin, so they are allowed to come back unchanged.
const FLIP_SAME = new Set('losxzHINOSXZ');

describe('every letter of every style', () => {
  for (const { id } of STYLES) {
    it(`${id}: each of A-Z and a-z becomes an assigned character that is not the plain letter`, () => {
      for (const ch of ALL) {
        const out = styleText(ch, id);
        expect(unassigned.test(out), `${id} ${ch} -> U+${out.codePointAt(0)!.toString(16)}`).toBe(false);
        // Small caps has no x in Unicode, so x is kept.
        const mayStay = (id === 'small-caps' && (ch === 'x' || ch === 'X')) || (id === 'upside-down' && FLIP_SAME.has(ch));
        if (!mayStay) expect(out, `${id} ${ch}`).not.toBe(ch);
      }
    });
  }
});

describe('the Unicode holes are filled from Letterlike Symbols', () => {
  it('script', () => {
    expect(styleText('BEFHILMR ego', 'script')).toBe('ℬℰℱℋℐℒℳℛ ℯℊℴ');
  });
  it('fraktur', () => {
    expect(styleText('CHIRZ', 'fraktur')).toBe('ℭℌℑℜℨ');
  });
  it('double-struck', () => {
    expect(styleText('CHNPQRZ', 'double-struck')).toBe('ℂℍℕℙℚℝℤ');
  });
  it('italic h', () => {
    expect(styleText('h', 'italic')).toBe('ℎ');
  });
});

describe('known outputs', () => {
  const cases: [LetterStyle, string, string][] = [
    ['bold', 'Hello 2026', '𝐇𝐞𝐥𝐥𝐨 𝟐𝟎𝟐𝟔'],
    ['italic', 'Hello', '𝐻𝑒𝑙𝑙𝑜'],
    ['sans-bold', 'Hi 7', '𝗛𝗶 𝟳'],
    ['script', 'Hello', 'ℋℯ𝓁𝓁ℴ'],
    ['bold-script', 'Hello', '𝓗𝓮𝓵𝓵𝓸'],
    ['double-struck', 'R 1', 'ℝ 𝟙'],
    ['circled', 'Hi 10', 'Ⓗⓘ ①⓪'],
    ['squared', 'Hi', '🄷🄸'],
    ['circled-negative', 'Hi', '🅗🅘'],
    ['squared-negative', 'Hi', '🅷🅸'],
    ['fullwidth', 'Hi!', 'Ｈｉ！'],
    ['small-caps', 'Hello', 'ʜᴇʟʟᴏ'],
    ['strike', 'ab', 'a̶b̶'],
    ['underline', 'a b', 'a̲ ̲b̲'],
    ['upside-down', 'Hello world', 'plɹoʍ ollǝH'],
  ];
  for (const [style, input, output] of cases) {
    it(`${style}: ${input}`, () => {
      expect(styleText(input, style)).toBe(output);
    });
  }

  it('leaves characters it has no styled twin for as they are', () => {
    expect(styleText('é ½ 日本 🙂', 'bold')).toBe('é ½ 日本 🙂');
  });

  it('keeps line breaks out of the strike-through marks', () => {
    expect(styleText('a\nb', 'strike')).toBe('a̶\nb̶');
  });
});

describe('fancy-to-plain turns the output back into the input', () => {
  const text = 'The Quick Brown Fox Jumps Over 2 Lazy Dogs';
  for (const { id } of STYLES) {
    if (id === 'upside-down') continue;
    it(id, () => {
      let expected = text;
      if (id === 'small-caps') expected = text.toLowerCase();
      if (id === 'squared' || id === 'circled-negative' || id === 'squared-negative') expected = text.toUpperCase();
      expect(toPlainLetters(styleText(text, id))).toBe(expected);
    });
  }
});

describe('upside-down', () => {
  it('flips back when run twice, for every letter, digit and mapped mark', () => {
    const s = `${ALL} ${DIGITS} .,'"?!()[]{}<>_&;`;
    expect(styleText(styleText(s, 'upside-down'), 'upside-down')).toBe(s);
  });

  it('turns lines over too, and keeps an accented letter in one piece', () => {
    expect(styleText('ab\ncé', 'upside-down')).toBe('éɔ\nqɐ');
    expect(styleText('ce\u0301', 'upside-down')).toBe('e\u0301ɔ');
    expect(styleText('a\r\nb', 'upside-down')).toBe('q\nɐ');
  });
});

describe('styleAll', () => {
  it('gives every style, in order', () => {
    const all = styleAll('Hi');
    expect(all.map((r) => r.id)).toEqual(STYLES.map((s) => s.id));
    expect(all.find((r) => r.id === 'bold')!.text).toBe('𝐇𝐢');
  });
});

describe('input caps', () => {
  it('refuses one style past its cap with a message that says how much it takes', () => {
    expect(() => styleText('a'.repeat(MAX_STYLE_CHARS + 1), 'bold')).toThrow('up to 100,000 characters');
    expect(styleText('a'.repeat(MAX_STYLE_CHARS), 'bold')).toHaveLength(MAX_STYLE_CHARS * 2);
  });

  it('refuses every style at once past the smaller cap', () => {
    expect(() => styleAll('a'.repeat(MAX_ALL_CHARS + 1))).toThrow('up to 5,000 characters');
    expect(styleAll('a'.repeat(MAX_ALL_CHARS))).toHaveLength(STYLES.length);
  });
});
