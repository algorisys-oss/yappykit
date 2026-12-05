import type { ToolCopy } from '../types';

/** Font Preview: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Font Preview: Inspect TTF, OTF, WOFF and WOFF2 Files | YappyKit',
  seoDescription:
    'Open a font file to see its names, version, licence, glyph count and Unicode coverage, try it at several sizes, and browse every character it draws.',
  heroTitle: 'Font Preview',
  heroNote:
    'Open a TTF, OTF, WOFF or WOFF2 file. You get its names, version, licence, glyph count and Unicode coverage, a type tester at six sizes and a grid of every character.',
  content: {
    howItWorks: [
      'The page reads the font\'s own tables: name for the names, version and licence; maxp for the glyph count; cmap for which characters it draws; OS/2, head and post for weight, width, slant and spacing; fvar for variable axes; and GSUB and GPOS for its OpenType features.',
      'Only those tables are read, straight from the file on your device, so even a 20 MB font is quick. WOFF files are unpacked table by table with the browser\'s built-in decompressor.',
      'WOFF2 packs all its tables into one Brotli stream. Where your browser offers Brotli to pages, the tables are read the same way. Where it does not, the page says so, and still previews the font, because every current browser can draw WOFF2 itself.',
      'The type tester and the character grid use the browser\'s own rendering of the file, loaded under a private name so it cannot replace a font the page uses. Nothing is uploaded.',
    ],
    steps: [
      'Choose a font file. TTF, OTF, TTC, WOFF and WOFF2 all work.',
      'Read the details: family, style, version, glyph count, weight and licence.',
      'Type your own words in Sample text to see them at 12 to 72 pixels. Switch features such as small capitals or old-style figures on and off if the font has them.',
      'Scroll to the Unicode blocks and the character grid to see exactly which characters the font covers.',
    ],
    tips: [
      'Check the Licence row before you put a font on a website. Many desktop licences do not allow web embedding.',
      'The glyph count is often higher than the characters mapped. The extra glyphs are ligatures, alternates and small capitals reached through features.',
      'A font that covers only Basic Latin will show other languages in a fallback font. The coverage list tells you before your readers do.',
      'For a variable font, the axis sliders let you try any weight or width between its limits.',
    ],
    faqs: [
      {
        q: 'Why are the details missing for my WOFF2 file?',
        a: 'WOFF2 tables are compressed with Brotli, and not every browser lets a page decode Brotli. In that case the page previews the font but cannot read its tables. Try another browser, or open the TTF or OTF version of the same font.',
      },
      {
        q: 'What is the difference between glyphs and characters mapped?',
        a: 'Glyphs are the shapes in the font. Characters mapped are the letters, digits and symbols that point to a glyph. A font with 600 glyphs and 400 mapped characters has 200 shapes, such as ligatures or small capitals, that you reach only through features.',
      },
      {
        q: 'Is my font file uploaded?',
        a: 'No. It is read in this browser tab and never leaves your device. That matters for licensed and unreleased fonts.',
      },
      {
        q: 'Can I see every font in a .ttc collection?',
        a: 'The report shows the first font in the collection, and so does the preview, because a browser can only load a collection\'s first font through the FontFace API.',
      },
    ],
  },
  article: {
    heading: 'Checking a font before you use it on a client site',
    paragraphs: [
      'A client sends you BrandSans-Regular.otf and asks for it on their new website. Open it here first. The details list reads, for example: family BrandSans, style Regular, version 2.004, format TrueType / OpenType with PostScript (CFF) outlines, 612 glyphs in the font, 438 characters mapped, weight 400 (Regular). Those numbers already tell you the font has about 170 extra shapes, likely ligatures and alternates.',
      'Now read the Licence row. Font licences are written into the file by the foundry, and this is where you find out whether web use is allowed. If it says something like "This font may not be embedded in web pages", you need a web licence before going further. If it names the SIL Open Font License, web use is allowed, and the Licence address row gives the link to the full text.',
      'Next, check the coverage. The client\'s site has a German and a Polish version. The Unicode blocks list shows Basic Latin 95 of 95 and Latin-1 Supplement 96 of 96, which covers German. Latin Extended-A, which holds Polish letters such as ł and ś, shows 0. Polish pages would set those letters in a fallback font, in the middle of words. You can confirm it by typing "Zażółć gęślą jaźń" into the Sample text box and watching which letters change shape.',
      'Then try the features. If the OpenType features row lists small capitals and old-style figures, tick them in the type tester and look at the result at 16 and 24 pixels, where body text lives. The character grid shows every mapped character in the font itself; hover a cell to see its Unicode name and number. That is the quickest way to find out whether the font has a proper euro sign or arrows.',
      'There are limits. The report reads the font\'s tables as they are; it does not check that the outlines are well made or that hinting is good. WOFF2 details need a browser that offers Brotli to pages. For a .ttc collection only the first font is shown. Transformed WOFF2 glyph tables are not unpacked, which does not affect anything this page reports. The character grid shows the first 6,000 characters of a very large font.',
    ],
  },
};

export default copy;
