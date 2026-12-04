import { describe, it, expect } from 'vitest';
import { cleanText, fancyToPlain, smartenQuotes, straightenQuotes, stripHtml, collapseSpaces, NO_CLEANING } from './clean';

describe('collapseSpaces', () => {
  it('squeezes runs of spaces and tabs, and trims each line', () => {
    expect(collapseSpaces('  two   spaces\there  \nnext\t line ', { blankLines: false })).toBe('two spaces here\nnext line');
  });

  it('can also squeeze runs of blank lines down to one', () => {
    expect(collapseSpaces('a\n\n\n\nb\n \n\nc', { blankLines: true })).toBe('a\n\nb\n\nc');
    expect(collapseSpaces('a\n\n\nb', { blankLines: false })).toBe('a\n\n\nb');
  });

  it('turns no-break and other odd spaces into plain ones', () => {
    expect(collapseSpaces('a  b c', { blankLines: false })).toBe('a b c');
  });
});

describe('quotes', () => {
  it('straightens curly quotes, apostrophes and primes', () => {
    expect(straightenQuotes('“Don’t,” she said. ‘Yes’ „x‟ 5′ 10″')).toBe('"Don\'t," she said. \'Yes\' "x" 5\' 10"');
  });

  it('curls straight quotes by where they sit', () => {
    expect(smartenQuotes('"Don\'t," she said. \'Yes\' (\"x\")')).toBe('“Don’t,” she said. ‘Yes’ (“x”)');
  });

  it('treats a leading apostrophe on a year or a dropped letter as an apostrophe', () => {
    expect(smartenQuotes("back in '99 rock 'n' roll")).toBe('back in ’99 rock ’n’ roll');
  });

  it('round-trips', () => {
    const s = 'He said "it\'s fine" and left.';
    expect(straightenQuotes(smartenQuotes(s))).toBe(s);
  });
});

describe('stripHtml', () => {
  it('keeps the words, breaks lines at blocks and decodes entities', () => {
    expect(stripHtml('<h1>Hi&nbsp;there</h1><p>Tom &amp; <b>Jerry</b><br>next</p><ul><li>one</li><li>two</li></ul>')).toBe(
      'Hi there\nTom & Jerry\nnext\none\ntwo',
    );
  });

  it('drops scripts, styles and comments with their contents', () => {
    expect(stripHtml('a<script>alert("<b>")</script><style>p{}</style><!-- note -->b')).toBe('ab');
  });

  it('leaves a lone < that is not a tag alone', () => {
    expect(stripHtml('1 < 2 and 3 > 2')).toBe('1 < 2 and 3 > 2');
  });
});

describe('fancyToPlain', () => {
  it('turns the styled letters from "font generators" back into plain ones', () => {
    expect(fancyToPlain('𝓯𝓪𝓷𝓬𝔂 𝐁𝐨𝐥𝐝 𝕯𝖗𝖆𝖐𝖊 ⓒⓘⓡⓒⓛⓔ Ｆｕｌｌ 🅝🅔🅖 🅰🅱 ᴛɪɴʏ x²')).toBe(
      'fancy Bold Drake circle Full NEG AB tiny x2',
    );
  });

  it('fills the holes in the maths alphabets, like ℝ and ℎ', () => {
    expect(fancyToPlain('ℝ𝕖𝕒𝕝 𝑥ℎ')).toBe('Real xh');
  });

  it('removes strike-through and underline marks but keeps real accents', () => {
    expect(fancyToPlain('s̶t̶r̶i̶k̶e̶ u̲n̲d̲e̲r̲ café')).toBe('strike under café');
  });

  it('leaves emoji, flags and other scripts alone', () => {
    expect(fancyToPlain('🇬🇧 😀 日本 Ελλάδα ½ ﬁ')).toBe('🇬🇧 😀 日本 Ελλάδα ½ ﬁ');
  });
});

describe('cleanText', () => {
  it('does nothing with nothing chosen', () => {
    expect(cleanText('  <b>“x”</b>  ', NO_CLEANING)).toBe('  <b>“x”</b>  ');
  });

  it('runs the worked example: HTML out, fancy letters plain, quotes straight, spaces squeezed', () => {
    expect(
      cleanText('<p>  𝐒𝐚𝐥𝐞:   “50% off”  </p>', {
        ...NO_CLEANING, html: true, fancy: true, quotes: 'straight', spaces: true,
      }),
    ).toBe('Sale: "50% off"');
  });
});

describe('cleanText blank lines alone', () => {
  it('squeezes blank-line runs without touching spaces', () => {
    expect(cleanText('a  b\n\n\n\nc', { ...NO_CLEANING, blankLines: true })).toBe('a  b\n\nc');
  });
});
