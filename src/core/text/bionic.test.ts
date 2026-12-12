import { describe, expect, it } from 'vitest';
import { boldLength, bionicSegments, bionicHtml, bionicMarkdown, MAX_BIONIC_CHARS } from './bionic';

describe('boldLength', () => {
  it('bolds about half of a word, rounding up, and all of a very short one', () => {
    expect(boldLength('a')).toBe(1);
    expect(boldLength('to')).toBe(1);
    expect(boldLength('the')).toBe(2);
    expect(boldLength('read')).toBe(2);
    expect(boldLength('reading')).toBe(4);
  });

  it('takes less at a lighter strength and more at a stronger one', () => {
    expect(boldLength('reading', 0.3)).toBe(3);
    expect(boldLength('reading', 0.7)).toBe(5);
  });

  it('counts letters, not UTF-16 units, so an accented or astral letter is not split', () => {
    expect(boldLength('été')).toBe(2);
    expect(boldLength('𝒜𝒷𝒸𝒹')).toBe(2);
  });
});

describe('bionicSegments', () => {
  it('keeps every character, in order, split into bold, plain and gaps', () => {
    const text = 'Read this, quickly!\nThen 42 more.';
    const segs = bionicSegments(text);
    expect(segs.map((s) => s.bold + s.rest).join('')).toBe(text);
    expect(segs[0]).toEqual({ bold: 'Re', rest: 'ad' });
  });

  it('leaves numbers and punctuation unbolded', () => {
    const segs = bionicSegments('42 ... ok');
    expect(segs.filter((s) => s.bold).map((s) => s.bold)).toEqual(['o']);
  });

  it('refuses text past the cap with a reason', () => {
    expect(() => bionicSegments('a'.repeat(MAX_BIONIC_CHARS + 1))).toThrow(/characters/);
  });
});

describe('output formats', () => {
  it('escapes HTML and keeps line breaks', () => {
    expect(bionicHtml('Tom & <b>\nJerry')).toBe('<b>To</b>m &amp; &lt;<b>b</b>&gt;<br>\n<b>Jer</b>ry');
  });

  it('writes Markdown bold, escaping asterisks in the text', () => {
    expect(bionicMarkdown('read *this*')).toBe('**re**ad \\***th**is\\*');
  });
});
