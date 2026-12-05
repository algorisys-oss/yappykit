import type { ToolCopy } from '../types';

/** PDF Compare: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Compare Two PDFs: Text and Visual Differences | YappyKit',
  seoDescription:
    'Compare two PDF files page by page: see which lines of text changed, or highlight every pixel that differs on a page, with a count. No upload needed.',
  heroTitle: 'PDF Compare',
  heroNote:
    'Find what changed between two versions of a PDF. Compare the text page by page, or see the pixels that differ highlighted in red. Neither file is uploaded.',
  content: {
    howItWorks: [
      'Both PDFs are opened by pdf.js in this tab and the text of every page is read. Page 1 is compared with page 1, page 2 with page 2, and so on, with the same line diff the Diff Checker uses.',
      'Visual changes draws one page of each file at 100 DPI and counts the pixels that differ. Changed pixels are shown in red over a faded copy of the first page.',
      'When the files have different page counts, the extra pages are listed as being in one file only. When pages are different sizes, the area they share is compared and the page says so.',
    ],
    steps: [
      'Choose the first PDF and the second PDF. You can also paste both with Ctrl+V.',
      'Read the summary: how many pages each has, and how many pages changed.',
      'In Text changes, read the removed and added lines for each changed page.',
      'Switch to Visual changes and pick a page to see where it differs.',
    ],
    tips: [
      'Ignore changes in spacing only is on by default, because two exports of one document often differ in spaces alone.',
      'A page added near the start shifts every later page, so they all show as changed. Check the page counts in the summary first.',
      'Scanned PDFs have no text. Use Visual changes for them.',
      'Small differences in the edges of letters are ignored in the visual count, so two exports from different programs do not light up everywhere.',
    ],
    faqs: [
      { q: 'Are my PDFs uploaded?', a: 'No. Both files are opened in your browser tab, and the comparison runs there. The pixel count runs in a background worker in the same tab.' },
      { q: 'What if the PDFs have different numbers of pages?', a: 'Pages are compared by number up to the end of the shorter file. The rest are listed as being only in the first or the second PDF, and the summary names them.' },
      { q: 'Why is every page after page 3 marked as changed?', a: 'A page was probably added or removed near page 3, so page 4 of one file is now page 5 of the other. Pages are paired by number, not matched by content.' },
      { q: 'Does it compare images and formatting?', a: 'Text changes compares words only. Visual changes compares what the page looks like, so it does catch a moved picture, a new colour or a changed font, one page at a time.' },
      { q: 'Can I compare scanned PDFs?', a: 'Only visually. A scan has no text inside it, so the text comparison has nothing to read and says so.' },
    ],
  },
  article: {
    heading: 'Two ways to compare PDFs, and why neither one is enough alone',
    paragraphs: [
      'When a contract or a report comes back as a new PDF, the question is what changed. A PDF does not keep a history of edits, so the only way to answer is to compare the two files. There are two different things to compare: the words, and the look of the page. This tool does both, because each one misses what the other catches.',
      'The text comparison reads every page’s text layer, the same text PDF to Text extracts, and pairs page 1 with page 1, page 2 with page 2. Each pair goes through a line diff based on Myers’ algorithm, the method behind most version control tools. It finds the smallest set of removed and added lines that turns one page into the other, and within a changed line it marks the words that differ. With Ignore changes in spacing only, runs of spaces are treated as one, because two exports of the same document often differ only in how spaces were stored.',
      'Pairing by page number is a deliberate choice. It is predictable and right for the common case, two drafts with the same structure. Its weakness is plain: if a page is added near the start, every later page shifts by one and they all show as changed. The summary at the top always states both page counts, so a shift like that is easy to recognise. When one file is longer, its extra pages are listed as being in that file only, rather than diffed against nothing.',
      'The visual comparison answers a different question: does the page look different? One page of each file is drawn at 100 dots per inch, and the two pictures are compared pixel by pixel in a background worker, using the same code as Image Compare. A pixel counts as changed when any colour channel moves by more than 10 levels out of 255. That small allowance means two PDF programs drawing the same letter with slightly different smoothing do not light up the whole page. The result is a count, the share of the page that changed, and a map with changed pixels in red.',
      'Each method has blind spots. Text comparison sees nothing in a scan, and nothing in a changed picture, colour or layout. Visual comparison sees those, but it works on one page at a time, and a paragraph that reflowed by one line makes everything below it count as changed. Pages of different sizes are compared over the area they share from the top left corner, and the page says so. Neither method can say why something changed, only where.',
    ],
  },
};

export default copy;
