import type { ToolCopy } from '../types';

/** Interleave PDF Pages: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Interleave PDF Pages: Merge Fronts and Backs of a Scan | YappyKit',
  seoDescription:
    'Merge two PDFs by alternating their pages: front, back, front, back. Can reverse the backs, as a one-sided scanner makes them. Runs in your browser, no upload.',
  heroTitle: 'Interleave PDF Pages',
  heroNote:
    'Join a PDF of fronts and a PDF of backs into one double-sided document, page by page. Both files stay in this browser tab.',
  content: {
    howItWorks: [
      'Choose two PDFs. The new file takes page 1 of the first, then a page of the second, then page 2 of the first, and so on. The page shows the exact order before you save it.',
      'On a one-sided scanner you scan the fronts, turn the stack over and scan the backs. The backs then come out last page first, so the second file is read backwards by default. Turn that off if your second file is already in page order.',
      'Pages are copied, not redrawn, so nothing loses quality, and neither file is uploaded.',
    ],
    steps: [
      'Choose the first PDF, with the fronts.',
      'Choose the second PDF, with the backs.',
      'Set whether the second PDF runs last page first, and check the order shown.',
      'Press Interleave the pages and download the result.',
    ],
    tips: [
      'In the order shown, A3 means page 3 of the first file and B1 means page 1 of the second.',
      'If the files have different page counts, the extra pages of the longer one go at the end, and the page tells you so.',
      'Blank backs come through as blank pages. Remove Blank Pages from a PDF can take them out afterwards.',
      'The two files do not need the same page size. Each page keeps its own.',
    ],
    faqs: [
      {
        q: 'How do I combine front and back scans into one PDF?',
        a: 'Scan all the fronts into one PDF, turn the stack over and scan the backs into a second. Choose both here, leave The second PDF runs last page first on, and press Interleave the pages.',
      },
      {
        q: 'Why are the backs in reverse order?',
        a: 'When you turn the whole stack over, the last sheet is now on top, so the scanner reads its back first. The second file therefore starts with the back of the last page.',
      },
      {
        q: 'What if one file has more pages than the other?',
        a: 'The pages are alternated for as long as both files have pages, and the rest of the longer file is added at the end. The page warns you when the counts differ, since that usually means a sheet was missed.',
      },
      {
        q: 'Is anything uploaded?',
        a: 'No. Both PDFs are read and the new one is written in your browser.',
      },
    ],
  },
  article: {
    heading: 'Double-sided scanning on a one-sided scanner',
    paragraphs: [
      'Many home and office scanners, and most scanner apps, scan one side of a sheet at a time. Scanning a double-sided document one sheet at a time, flipping each by hand, is slow and easy to get wrong. The quicker routine is two passes: feed the whole stack to scan every front, turn the stack over, and feed it again to scan every back. The result is two PDFs, and the job left is to merge them so each back follows its front.',
      'That merge is called interleaving. Ordinary merging puts one file after the other, which gives all the fronts and then all the backs. Interleaving alternates: page 1 of the fronts, page 1 of the backs, page 2 of the fronts, page 2 of the backs. This tool shows the order it is about to write, using A for the first file and B for the second, so you can check it before anything is saved.',
      'There is a twist that catches most people. When you turn the stack over for the second pass, the last sheet ends up on top, so the scanner reads the back of the last sheet first. The backs file therefore runs backwards. With The second PDF runs last page first switched on, which is the default, the tool reads the second file from its end: A1, B5, A2, B4 and so on for a five-sheet document. If your scanner or app already put the backs in order, switch it off.',
      'The pages are copied into the new document with pdf-lib, object for object. Nothing is rendered again, so a scanned page keeps its exact pixels and a page with real text keeps it. Each page keeps its own size and rotation. Neither file leaves your device.',
      'A few honest limits. The tool cannot tell a back from a front, so if a sheet was missed or fed twice, the pairs after it will be off by one; the warning about different page counts is the usual sign. Blank backs are kept as blank pages. Bookmarks from either file are not carried over, and fillable forms are no longer fillable. Password-protected files must be unlocked first.',
    ],
  },
};

export default copy;
