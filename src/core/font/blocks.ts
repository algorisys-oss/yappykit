/**
 * Unicode blocks, for saying what a font covers in words a person knows.
 *
 * Not the full list of 300-odd blocks: these are the ones fonts actually
 * target, from Latin through the major scripts to symbols and emoji. A font's
 * code points outside them still count in its total and still appear in the
 * glyph grid; they just get no row of their own. Basic Latin and Latin-1 start
 * after their control characters, which no font draws.
 */
import type { Coverage } from './cmap';

export interface Block {
  name: string;
  start: number;
  end: number;
}

const TABLE: [string, number, number][] = [
  ['Basic Latin', 0x0020, 0x007e],
  ['Latin-1 Supplement', 0x00a0, 0x00ff],
  ['Latin Extended-A', 0x0100, 0x017f],
  ['Latin Extended-B', 0x0180, 0x024f],
  ['IPA Extensions', 0x0250, 0x02af],
  ['Spacing Modifier Letters', 0x02b0, 0x02ff],
  ['Combining Diacritical Marks', 0x0300, 0x036f],
  ['Greek and Coptic', 0x0370, 0x03ff],
  ['Cyrillic', 0x0400, 0x04ff],
  ['Cyrillic Supplement', 0x0500, 0x052f],
  ['Armenian', 0x0530, 0x058f],
  ['Hebrew', 0x0590, 0x05ff],
  ['Arabic', 0x0600, 0x06ff],
  ['Syriac', 0x0700, 0x074f],
  ['Thaana', 0x0780, 0x07bf],
  ['Devanagari', 0x0900, 0x097f],
  ['Bengali', 0x0980, 0x09ff],
  ['Gurmukhi', 0x0a00, 0x0a7f],
  ['Gujarati', 0x0a80, 0x0aff],
  ['Oriya', 0x0b00, 0x0b7f],
  ['Tamil', 0x0b80, 0x0bff],
  ['Telugu', 0x0c00, 0x0c7f],
  ['Kannada', 0x0c80, 0x0cff],
  ['Malayalam', 0x0d00, 0x0d7f],
  ['Sinhala', 0x0d80, 0x0dff],
  ['Thai', 0x0e00, 0x0e7f],
  ['Lao', 0x0e80, 0x0eff],
  ['Tibetan', 0x0f00, 0x0fff],
  ['Myanmar', 0x1000, 0x109f],
  ['Georgian', 0x10a0, 0x10ff],
  ['Hangul Jamo', 0x1100, 0x11ff],
  ['Ethiopic', 0x1200, 0x137f],
  ['Cherokee', 0x13a0, 0x13ff],
  ['Khmer', 0x1780, 0x17ff],
  ['Mongolian', 0x1800, 0x18af],
  ['Phonetic Extensions', 0x1d00, 0x1d7f],
  ['Latin Extended Additional', 0x1e00, 0x1eff],
  ['Greek Extended', 0x1f00, 0x1fff],
  ['General Punctuation', 0x2000, 0x206f],
  ['Superscripts and Subscripts', 0x2070, 0x209f],
  ['Currency Symbols', 0x20a0, 0x20cf],
  ['Letterlike Symbols', 0x2100, 0x214f],
  ['Number Forms', 0x2150, 0x218f],
  ['Arrows', 0x2190, 0x21ff],
  ['Mathematical Operators', 0x2200, 0x22ff],
  ['Miscellaneous Technical', 0x2300, 0x23ff],
  ['Enclosed Alphanumerics', 0x2460, 0x24ff],
  ['Box Drawing', 0x2500, 0x257f],
  ['Block Elements', 0x2580, 0x259f],
  ['Geometric Shapes', 0x25a0, 0x25ff],
  ['Miscellaneous Symbols', 0x2600, 0x26ff],
  ['Dingbats', 0x2700, 0x27bf],
  ['Braille Patterns', 0x2800, 0x28ff],
  ['Latin Extended-C', 0x2c60, 0x2c7f],
  ['CJK Symbols and Punctuation', 0x3000, 0x303f],
  ['Hiragana', 0x3040, 0x309f],
  ['Katakana', 0x30a0, 0x30ff],
  ['Bopomofo', 0x3100, 0x312f],
  ['Hangul Compatibility Jamo', 0x3130, 0x318f],
  ['CJK Unified Ideographs Extension A', 0x3400, 0x4dbf],
  ['CJK Unified Ideographs', 0x4e00, 0x9fff],
  ['Latin Extended-D', 0xa720, 0xa7ff],
  ['Hangul Syllables', 0xac00, 0xd7af],
  ['Private Use Area', 0xe000, 0xf8ff],
  ['CJK Compatibility Ideographs', 0xf900, 0xfaff],
  ['Alphabetic Presentation Forms', 0xfb00, 0xfb4f],
  ['Arabic Presentation Forms-A', 0xfb50, 0xfdff],
  ['Combining Half Marks', 0xfe20, 0xfe2f],
  ['Arabic Presentation Forms-B', 0xfe70, 0xfeff],
  ['Halfwidth and Fullwidth Forms', 0xff00, 0xffef],
  ['Specials', 0xfff0, 0xffff],
  ['Mathematical Alphanumeric Symbols', 0x1d400, 0x1d7ff],
  ['Miscellaneous Symbols and Pictographs', 0x1f300, 0x1f5ff],
  ['Emoticons', 0x1f600, 0x1f64f],
  ['Transport and Map Symbols', 0x1f680, 0x1f6ff],
  ['Supplemental Symbols and Pictographs', 0x1f900, 0x1f9ff],
  ['CJK Unified Ideographs Extension B', 0x20000, 0x2a6df],
];

export const BLOCKS: Block[] = TABLE.map(([name, start, end]) => ({ name, start, end }));

export interface BlockCoverage extends Block {
  covered: number;
  size: number;
}

type Has = Pick<Coverage, 'has'>;

export function blockCoverage(coverage: Has, blocks: Block[] = BLOCKS): BlockCoverage[] {
  const out: BlockCoverage[] = [];
  for (const b of blocks) {
    let covered = 0;
    for (let cp = b.start; cp <= b.end; cp++) if (coverage.has(cp)) covered++;
    if (covered > 0) out.push({ ...b, covered, size: b.end - b.start + 1 });
  }
  return out;
}

const isDrawable = (cp: number) => cp >= 0x20 && !(cp >= 0x7f && cp <= 0x9f) && !(cp >= 0xd800 && cp <= 0xdfff);

/** The first `limit` code points the font covers, in code point order, controls and surrogates left out. */
export function codepointsIn(coverage: Has, limit: number): number[] {
  const out: number[] = [];
  for (let cp = 0x20; cp <= 0x10ffff && out.length < limit; cp++) if (isDrawable(cp) && coverage.has(cp)) out.push(cp);
  return out;
}
