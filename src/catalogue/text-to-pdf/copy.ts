import type { ToolCopy } from '../types';

/** Text to PDF: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Text to PDF: Turn Plain Text or a .txt File into a PDF | YappyKit',
  seoDescription:
    'Paste plain text or open a .txt file and download a clean PDF, with your choice of paper, margins and font. Made in your browser; nothing is uploaded.',
  heroTitle: 'Text to PDF',
  heroNote:
    'Paste or type plain text, or open a .txt file, and download it as a tidy PDF. The PDF is made in this browser tab and the text is not uploaded.',
  content: {
    howItWorks: [
      'The text is set in one of the standard PDF fonts: Helvetica, Times or Courier. Every PDF reader has these built in, so the file needs no embedded font and stays small. A page of text is usually a few kilobytes.',
      'Long lines wrap at a space to fit the page. A word wider than the page, such as a long web address, is cut where it has to be. Spaces and indentation are kept as you typed them, and a tab moves to the next stop of four characters.',
      'The PDF is rebuilt a moment after each change, so the page count and the picture of the first page are always the real file. The work runs in a background thread of your browser, so typing stays smooth even with a long text.',
    ],
    steps: [
      'Paste or type your text, or open a .txt file.',
      'Pick a look: Readable, Compact or Code listing.',
      'Choose the paper size and margins if the defaults do not suit you.',
      'Check the page count and the first page, then download the PDF.',
    ],
    tips: [
      'Use Code listing for source code, logs and anything set out in columns. Courier gives every character the same width, so columns stay lined up.',
      'To start a new page at a chosen point, put a form feed character in the text. Many editors type one with Ctrl+L, and printer output often has them already.',
      'Compact fits about one and a half times as much text on a page as Readable, which helps when a long text has to be printed or attached.',
      'Your text stays in your browser; nothing is uploaded.',
    ],
    faqs: [
      { q: 'How do I convert a .txt file to PDF?', a: 'Open the file with Or open a .txt file, or paste its contents into the box. The PDF is made straight away; press Download to save it.' },
      { q: 'Why do some characters show as a question mark?', a: 'The standard PDF fonts can draw Western European letters and common symbols, but not, for example, the rupee sign, Greek, Cyrillic or Chinese. The page lists every such character before you download, and each one prints as “?”.' },
      { q: 'Can I start a new page where I want?', a: 'Yes. A form feed character in the text starts a new page, the way printers have always read it. A form feed at the very end does not add an empty page.' },
      { q: 'Is my text uploaded?', a: 'No. The PDF is made by JavaScript in this browser tab. You can check in your browser’s network panel: nothing is sent while you type or download.' },
      { q: 'Does it keep bold, headings or links?', a: 'No. It takes plain text and sets it in one font and size. For headings and formatting, write Markdown and use Markdown to PDF instead.' },
    ],
  },
  article: {
    heading: 'Why a text PDF uses fonts that are never in the file, and what that costs',
    paragraphs: [
      'Every PDF reader carries fourteen fonts that a file may use without including them: Helvetica, Times and Courier, each in regular, bold, italic and bold italic, plus two symbol fonts. A PDF that sets its text in one of these only names the font. It does not hold a copy. That is why a page of text made here comes out at a few kilobytes, while the same page with an embedded font starts at tens of kilobytes. It also means the file looks the same in Acrobat, in a browser and on a phone, because the reader supplies the letters.',
      'The price is the character set. The standard fonts are encoded in WinAnsi, a table of about 220 characters: the Latin alphabet with the accents of Western Europe, the common punctuation and a few dozen symbols such as the euro sign and curly quotes. Anything outside that table has no glyph to draw. The PDF library this tool uses refuses such text outright, so the tool replaces each missing character with a question mark and tells you which characters they were, with their Unicode code points. You see the list before you download, rather than finding the gaps after you have sent the file.',
      'Layout follows the rules of a plain text file. Each line of your text starts a new line on the page. A line wider than the space between the margins wraps at the last space that fits. If a single word is wider than the whole line, as a long web address or a block of base64 often is, it is cut at the last character that fits and continues on the next line. Spaces at the start of a line are kept, because in code and logs they carry meaning, and a tab moves to the next multiple of four characters. Line spacing is 1.3 times the font size, and each new page starts after the last line that fits above the bottom margin.',
      'The form feed is the oldest page break there is. Printers have treated character 12 as "eject this sheet" since the days of line printers, and some program listings and reports still contain them. Here a form feed starts a new page wherever it appears, so a report that was written for a printer comes out with the same page breaks. Windows and old Mac line endings are read as ordinary line breaks.',
      'There are honest limits. This is a plain text converter: there is no bold, no headings, no tables and no links, and the whole text is set in one font at one size. Scripts outside Western European Latin print as question marks, so a Hindi, Greek, Russian or Chinese text needs a tool that embeds a font. Right-to-left text is not reordered. A very long text of millions of characters is refused with a message rather than left to exhaust the memory of a phone.',
    ],
  },
};

export default copy;
