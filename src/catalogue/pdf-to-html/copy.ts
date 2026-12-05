import type { ToolCopy } from '../types';

/** PDF to HTML: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'PDF to HTML: Turn PDF Text into Clean HTML | YappyKit',
  seoDescription:
    'Convert the text of a PDF into simple, clean HTML with headings and paragraphs, one section per page. Preview it, copy the code or download an .html file.',
  heroTitle: 'PDF to HTML',
  heroNote:
    'Turn a PDF’s text into plain, semantic HTML: headings, paragraphs and one section per page. Preview it, copy it or download it. The PDF is not uploaded.',
  content: {
    howItWorks: [
      'The PDF is opened by pdf.js in this tab and the text on every page is read with its position and size.',
      'Lines are rebuilt from those positions. Lines close together become one paragraph; a bigger gap starts a new one. Lines set clearly larger than the body text become headings.',
      'The result is a short, valid HTML file with one section per page and no styling, ready to paste into a web page or a content system.',
    ],
    steps: [
      'Choose a PDF, or paste one with Ctrl+V.',
      'Wait a moment while each page is read.',
      'Check the result under Preview, or switch to HTML code to see the markup.',
      'Press Download .html, or Copy HTML to paste it somewhere else.',
    ],
    tips: [
      'The output has no CSS, so it takes on the look of the page you paste it into.',
      'A page with no text appears as an empty section with a comment, so page numbers still line up with the PDF.',
      'Two-column layouts come out line by line across both columns. Check the order of a paper or a newsletter before you use it.',
      'For plain text without tags, use PDF to Text.',
    ],
    faqs: [
      { q: 'Does it keep the layout of the PDF?', a: 'No. Only the text and its basic structure come across: headings, paragraphs and pages. Positions, columns, fonts, colours, images, tables and links are not reproduced.' },
      { q: 'How are headings found?', a: 'By size. The size most of the text is set in counts as body text. A short line at least 1.2 times that size becomes a heading, and the largest heading size is h1, the next h2, the rest h3. If all the text is one size, there are no headings.' },
      { q: 'Why is the result empty?', a: 'The PDF is almost certainly a scan, where each page is a picture of text. A picture has no text to read, and text recognition (OCR) is not something this site does.' },
      { q: 'Is the HTML safe to paste into my site?', a: 'Every piece of text from the PDF is escaped, so text such as <script> appears as text and never becomes a tag. The file contains no scripts, styles or links.' },
      { q: 'Is my PDF uploaded?', a: 'No. The PDF is read inside your browser tab, and the HTML is made there too.' },
    ],
  },
  article: {
    heading: 'Rebuilding headings and paragraphs from a PDF, which stores neither',
    paragraphs: [
      'HTML describes structure: this is a heading, this is a paragraph. A PDF describes appearance: draw these letters in this font at this point. Most PDFs carry no record of which line was a heading or where a paragraph ended, because the program that wrote them only needed the page to look right. Turning a PDF into HTML therefore means guessing the structure back from the appearance, and the honest version of that guess is a small set of clear rules.',
      'The first step is the same as in PDF to Text. pdf.js returns every run of text on a page with its position and size. Runs whose baselines sit within half a line height of each other form one line, sorted left to right, with a space added wherever the gap between two runs is wider than about a third of a character. Lines are then read from the top of the page down.',
      'Paragraphs come from the gaps between lines. Inside a paragraph, the distance from one baseline to the next is about one line height. When the distance is more than one and a half line heights, a new paragraph starts. The lines of one paragraph are joined with spaces into a single <p> element. Headings come from size. The tool finds the size most of the document’s characters are set in, which is the body text, and treats a line as a heading when it is at least 1.2 times that size and no longer than 200 characters. The distinct heading sizes are ranked, so the largest becomes h1, the next h2 and any smaller ones h3. In the sample four-page test file, the 28-point line Page 1 becomes an h1 and the two 12-point lines below it become two paragraphs, because the gap between them is 20 points.',
      'When a document is set in one size throughout, nothing is called a heading. Bold text or capitals might be headings, but they are just as often emphasis, and a wrong h2 in the middle of a paragraph is worse than none. Each page becomes a <section> with an id such as page-3, so links into the HTML can point at a page, and a page with no text keeps its section with a comment, so the numbering still matches the PDF. Every character from the PDF is escaped before it goes into the HTML, so text like <script> shows as text.',
      'The limits are real. Layout is not reproduced: positions, columns, fonts and colours are gone, and a two-column page reads across both columns line by line. Images, tables, links and form fields are not included. Lists come out as paragraphs. Hyphenated words split across lines keep their hyphen. And a scanned PDF has no text at all, so it produces nothing, which the tool tells you rather than handing over an empty file.',
    ],
  },
};

export default copy;
