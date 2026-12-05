import type { ToolCopy } from '../types';

/** PDF Page Counter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'PDF Page Counter: Count Pages in Many PDFs at Once | YappyKit',
  seoDescription:
    'Count the pages in one PDF or a whole folder of them, with a total and the sheets needed single or double sided. Read on your device, nothing is uploaded.',
  heroTitle: 'PDF Page Counter',
  heroNote:
    'Choose one PDF or many to see how many pages each has, the total, and how many sheets they need when printed. Files are read on this device and never uploaded.',
  content: {
    howItWorks: [
      'Each file is read in a background worker with the pdf-lib library, and its page tree is counted. The count is the number of pages a viewer shows, read from the file itself.',
      'The table lists each file with its page count, then a total. It also shows the sheets of paper needed. Single sided, that is one sheet per page. Double sided, each document starts on a fresh sheet, so a document with an odd page count leaves the back of its last sheet blank.',
      'A password-protected PDF is still counted, because the page tree is not encrypted. A file that cannot be read as a PDF is listed as unreadable and left out of the total.',
    ],
    steps: [
      'Choose one or more PDFs, or drop them on the page.',
      'Read the page count beside each file.',
      'Use the total and the sheet counts for your quote or your order.',
      'Add more files at any time; the total updates.',
    ],
    tips: [
      'For a print quote, give the shop the double-sided sheet count if each document is printed as its own set. Printing everything as one long run can save a few sheets.',
      'If a file shows as unreadable, open it in a viewer first. It may be damaged or not a PDF at all.',
      'Blank pages count as pages. A document with a blank separator page still needs paper for it.',
    ],
    faqs: [
      {
        q: 'Are my PDFs uploaded?',
        a: 'No. Every file is read by JavaScript in this tab, in a background worker. Nothing is sent to a server, so you can count confidential documents.',
      },
      {
        q: 'How are double-sided sheets worked out?',
        a: 'Each document needs its page count divided by two, rounded up, because a new document starts on a new sheet. Three files of 3, 4 and 1 pages need 2, 2 and 1 sheets, so 5 sheets in total, although they have 8 pages.',
      },
      {
        q: 'Can it count a password-protected PDF?',
        a: 'Yes. Encryption scrambles the text and images, but the list of pages is stored as plain structure. The page count of a locked file is real.',
      },
      {
        q: 'How many files can I count at once?',
        a: 'There is no fixed limit. Each file is read one after another, so a few hundred files take a while but do work. Very large files take longer to read than small ones.',
      },
    ],
  },
  article: {
    heading: 'Counting pages for a print quote without opening every file',
    paragraphs: [
      'A print shop gets a folder of forty PDFs and a request for a price by the end of the day. The price depends on the number of pages, and opening forty files in a viewer to read the page count in the corner is slow and easy to get wrong. Drop the whole folder here and each file gets a row with its page count, and the total sits under the list.',
      'Take three files: a 3-page letter, a 4-page report and a 1-page cover sheet. The total is 8 pages. Printed single sided, that is 8 sheets. Printed double sided, it is not 4 sheets, because each document starts on a new sheet. The letter needs 2 sheets with the last back blank, the report needs 2, and the cover sheet needs 1. That makes 5 sheets, and the table shows that figure so the quote matches the paper that will really be used.',
      'The count comes from the PDF’s page tree, the same list a viewer uses to show the pages. It is not estimated from the file size, which says very little: a 1-page scan can be larger than a 200-page text document. Password-protected files are counted too, since the page tree is plain structure even when the content is encrypted. A file that is damaged or not a PDF is shown as unreadable and left out of the total, so it cannot quietly change the price.',
      'Nothing leaves your device. That matters for this job more than most, because the documents people send to a print shop are often contracts, exam papers or medical forms. The files are read in a background worker in this tab and then forgotten when you close it.',
      'The tool has limits. It counts pages, not colour pages, so it cannot tell you how many pages need colour ink. It counts blank pages as pages, because they still take paper. It does not know the paper size each page will be printed on; use the page dimensions tool for that. And the double-sided figure assumes each file is printed as its own set.',
    ],
  },
};

export default copy;
