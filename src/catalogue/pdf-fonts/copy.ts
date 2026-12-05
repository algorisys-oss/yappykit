import type { ToolCopy } from '../types';

/** PDF Fonts: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'PDF Font Checker: See Fonts and Whether They Are Embedded | YappyKit',
  seoDescription:
    'List every font in a PDF with its type, whether it is embedded or subset, and the pages that use it. Find the fonts that will print differently. No upload.',
  heroTitle: 'PDF Fonts',
  heroNote:
    'Choose a PDF to list its fonts, see which ones are embedded, and find the pages each one is drawn on. The file is read on this device and never uploaded.',
  content: {
    howItWorks: [
      'The file is read in a background worker. Each font dictionary gives the font’s name, its type (Type1, TrueType, Type0 or Type3) and its font descriptor, which says whether a font file is embedded.',
      'A name like ABCDEF+Arial means the font is a subset: only the characters the document uses were embedded. The six capital letters and the plus sign are a tag the program added, and the tool shows the name without it.',
      'Pages are read from the drawing itself. The tool reads each page’s content stream, including reusable drawings and annotation appearances, and notes every font selected with the Tf operator. A font that is only listed in a page’s resources is shown as not drawn on any page.',
    ],
    steps: [
      'Choose a PDF, drop it on the page, or paste one.',
      'Look at the Embedded column first. A font that is not embedded and not one of the standard 14 is the one to fix.',
      'Check the pages column to find where that font is used.',
      'Re-export the document with font embedding turned on, then check it again here.',
    ],
    tips: [
      'In Word, embedding is under Options, Save, Embed fonts in the file. Most PDF export dialogs have a similar setting.',
      'A print shop’s preflight check will usually reject a file with fonts that are not embedded. Fixing it before you send it saves a round trip.',
      'Type3 fonts are drawings stored inside the file, so they always count as embedded. They can look blurry on screen in some viewers.',
    ],
    faqs: [
      {
        q: 'Is my PDF uploaded?',
        a: 'No. The file is read by JavaScript in this tab, in a background worker. Nothing is sent to a server.',
      },
      {
        q: 'Why do fonts that are not embedded print differently?',
        a: 'The PDF only holds the font’s name. The viewer or printer must find a font with that name, and if it does not have one it substitutes another. The substitute has different letter widths and shapes, so lines can wrap differently, text can overflow its box, and unusual characters can show as the wrong glyph or a blank box.',
      },
      {
        q: 'Is a standard 14 font that is not embedded a problem?',
        a: 'Usually not. Helvetica, Times, Courier, Symbol and ZapfDingbats in their styles are fonts every PDF reader must supply. Readers use fonts with near identical metrics, so the text keeps its layout. The letters may look slightly different from the original, and strict print workflows such as PDF/X still require them to be embedded.',
      },
      {
        q: 'What does subset mean?',
        a: 'Only the characters used in the document were embedded, not the whole font. It keeps the file small and prints correctly. It does mean the text is hard to edit later, because characters that were never used are not in the file.',
      },
    ],
  },
  article: {
    heading: 'Why a PDF that looks right on screen can print wrong',
    paragraphs: [
      'A PDF can carry its fonts inside the file or just name them. When a font is embedded, every viewer and printer draws the exact letters the author saw. When it is only named, the device that opens the file has to find that font on its own. If it cannot, it uses a substitute, and the substitute’s letters have different widths. A line that fitted on screen can wrap to the next line on paper, a table cell can overflow, and a character the substitute lacks can turn into an empty box.',
      'Open a simple four-page report made with a script and the table shows one row: Helvetica, type Type1, not embedded, not subset, pages 1, 2 and 4. Page 3 is blank, so it draws no text and is not listed. Helvetica is one of the standard 14 fonts that every PDF reader must supply, and the table marks it as such. That file will print with the same layout almost everywhere, though a strict print workflow may still ask for the font to be embedded.',
      'A report exported from a word processor tells a different story. It might show ABCDEF+Calibri, TrueType, embedded, subset, on every page, and Arial, TrueType, not embedded, on page 7. The Calibri rows are safe. The Arial row is the one that can go wrong on a printer without Arial, and the page column says exactly where to look. A font with no pages at all is listed in the file’s resources but never used to draw text, which is common and harmless.',
      'The page list is read from the drawing, not from the bookkeeping. Many programs put every font into every page’s resource list, so a font can appear to be on all pages when it is drawn on one. This tool reads the content streams and records each font the Tf operator selects, including text inside reusable drawings and inside annotation appearances such as filled form fields.',
      'The tool has limits. It reports whether a font file is embedded, not whether that file is complete or valid. It does not tell you which characters a subset contains. It cannot embed a missing font; that has to be done in the program that made the PDF. And text in a scanned page is a picture, so a scan shows no fonts at all.',
    ],
  },
};

export default copy;
