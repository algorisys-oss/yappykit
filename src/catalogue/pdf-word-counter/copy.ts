import type { ToolCopy } from '../types';

/** PDF Word Counter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'PDF Word Counter: Count Words and Characters in a PDF | YappyKit',
  seoDescription:
    'Count the words, characters and pages in a PDF, with words per page and reading time. The text is read on your device and the file is never uploaded.',
  heroTitle: 'PDF Word Counter',
  heroNote:
    'Choose a PDF to count its words and characters, page by page, with a reading time. The file is read on this device and never uploaded.',
  content: {
    howItWorks: [
      'The text layer of each page is read with pdf.js, in its own background worker. That is the same text you can select and copy in a PDF viewer.',
      'Words are counted with the same rule as the other counters on this site. "don\'t", "3.14" and "1,000" are one word each, and so is a hyphenated word such as "well-known".',
      'The totals show words, characters with and without spaces, pages and a reading time at 238 words a minute. A list shows the words on each page.',
      'Pages with no text layer are listed separately. These are blank pages or scanned pages, where the text is a picture.',
    ],
    steps: [
      'Choose a PDF, drop it on the page, or paste one.',
      'Read the word and character totals at the top.',
      'Check the words per page to find long or short sections.',
      'Look at the pages with no text: a scanned page there means its words were not counted.',
    ],
    tips: [
      'Headers, footers and page numbers are part of the text layer, so they are counted. For a strict essay count, subtract them yourself.',
      'If a page you can read is listed as having no text, it is a scan. Run it through OCR software first, then count again.',
      'To see exactly which text was counted, open the PDF to text tool and read it out.',
      'Character counts include spaces as well as letters. Use the count without spaces where a form asks for that.',
    ],
    faqs: [
      {
        q: 'Is my PDF uploaded to count the words?',
        a: 'No. The PDF is read by JavaScript in this tab. pdf.js parses it in a background worker, and nothing is sent to a server.',
      },
      {
        q: 'Why does a page show no words?',
        a: 'That page has no text layer. It is either blank or a scan, where each page is a picture of text. This site does not read text out of pictures (OCR), so those words are not counted.',
      },
      {
        q: 'Why is my count different from Word?',
        a: 'Word counts the document you typed. A PDF holds text as placed on the page, so page numbers, headers and footers add words, and a word broken across lines with a hyphen may count as two parts. The difference is usually small.',
      },
      {
        q: 'Does hidden text count?',
        a: 'Yes, if it is in the text layer. Text in white, or hidden under an image, is still text in the file and is counted. Text that is part of an image is not.',
      },
    ],
  },
  article: {
    heading: 'Counting the words in a PDF, and knowing which ones were missed',
    paragraphs: [
      'Take a four page report where pages 1, 2 and 4 each have a heading and two lines of text, and page 3 is blank. Opened here, it shows 54 words over 4 pages. The words per page read 18, 18, 0 and 18, and page 3 is listed as having no text. The heading "Page 1" counts as two words. "The quick brown fox jumps over the lazy dog." counts as nine.',
      'The text comes from the PDF’s text layer, the same text a viewer lets you select. pdf.js reads it page by page and the runs of text are joined back into lines. The count then uses the word rule shared by every counter on this site. A word is a run of letters, marks or digits. An apostrophe or a hyphen inside a word keeps it whole, so "don\'t" and "well-known" are one word. A point or a comma between digits does too, so "3.14" and "1,000" are one word each.',
      'The pages with no text are listed because they change what the total means. A blank page adds nothing, which is correct. A scanned page also adds nothing, but it may hold hundreds of words as a picture. If a contract shows 2,300 words and three pages with no text, those three pages are almost certainly scans, and the real count is higher. This site does not do OCR, so the tool says which pages it could not read rather than guessing.',
      'The reading time uses 238 words a minute, an average silent reading speed for adult non-fiction. The character counts are given with and without spaces, since forms and publishers ask for one or the other. Nothing is uploaded at any point: the file is parsed in a worker inside this tab.',
      'The tool has limits. Headers, footers, page numbers and footnotes are all in the text layer, so they are counted. Text hidden under an image or set in white is counted too. Text inside images, including scans, is not. A word hyphenated across two lines may count as two parts. A password-protected PDF cannot be read until the password is removed.',
    ],
  },
};

export default copy;
