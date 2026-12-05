import type { ToolCopy } from '../types';

/** Header and Footer for a PDF: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Add a Header and Footer to a PDF Online, Free | YappyKit',
  seoDescription:
    'Add header and footer text to every page of a PDF, left, centre and right, with the page number, page count, date and title filled in. In your browser, no upload.',
  heroTitle: 'Add a Header and Footer to a PDF',
  heroNote:
    'Put a line of text at the top and bottom of every page, in up to six places, with {page}, {pages}, {date} and {title} filled in for each page. Nothing is uploaded.',
  content: {
    howItWorks: [
      'There are six slots: left, centre and right in the header, and the same in the footer. Each holds one line of text. Leave a slot empty and nothing is printed there.',
      'Before each page is stamped, the tokens are filled in: {page} with its number, {pages} with the page count, {date} with today\'s date on your device, and {title} with the document\'s title, or its file name when it has none.',
      'The text is drawn in Helvetica on top of each page, about 10 mm from the edges of the page as it shows on screen, in a background worker in this tab.',
    ],
    steps: [
      'Choose a PDF, drop it on the file box, or paste one with Ctrl+V.',
      'Type the header and footer text, using the tokens where you want page numbers, the date or the title.',
      'Pick a date format if you used {date}, and check the summary and the preview.',
      'Press Download PDF.',
    ],
    tips: [
      'A classic layout: the title on the left of the header, the date on the right, and Page {page} of {pages} in the centre of the footer.',
      'Short slots read best. A long left slot and a long right slot can meet in the middle of a narrow page, so check the preview.',
      'The tokens are not case sensitive: {Page} works as well as {page}.',
    ],
    faqs: [
      {
        q: 'Where does {title} come from?',
        a: 'From the title saved inside the PDF, which a viewer usually shows in its window bar. Many PDFs have none; then the file name is used, without .pdf. The text under the slots shows which one this file will use.',
      },
      {
        q: 'Which date does {date} use?',
        a: 'Today\'s date on your device\'s clock and in its time zone, in the format you pick. The same date goes on every page.',
      },
      {
        q: 'Can I have a different header on the first page?',
        a: 'Not in one pass. Split off the first page with Split a PDF, stamp each part the way you want, and merge them back with Merge PDFs.',
      },
      {
        q: 'Is my PDF uploaded?',
        a: 'No. The file is read and stamped inside this browser tab, and the new copy is saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'Headers and footers for a PDF that has none',
    paragraphs: [
      'Word processors put headers and footers on every page while you write. A PDF that came from somewhere else, such as a scanner, a phone app or several files merged together, usually has none. That makes printed copies hard to keep track of: which document is this sheet from, how many pages should there be, and how old is it? This tool adds the missing lines to every page of an existing PDF.',
      'The layout follows the familiar three-part header and footer. Each of the six slots, left, centre and right at the top and the bottom, holds a line of text. Four tokens are filled in for each page: {page} becomes that page\'s number, {pages} the total number of pages, {date} today\'s date and {title} the document\'s title. So "Page {page} of {pages}" in the footer centre reads Page 3 of 12 on the third page of a twelve-page file. A token the tool does not know, such as {author}, is printed as typed, so a typo shows up on the preview.',
      'The date is read from your device\'s own clock, so it is the date where you are, not in some other time zone. Pick how it is written: 5 December 2026, December 5, 2026, 2026-12-05, or the short day-first and month-first styles. The title comes from the PDF\'s own title field when it has one, and from the file name otherwise. The text under the slots names the title it found.',
      'Each line is placed from the page as a viewer shows it, so a page saved sideways with a rotation setting, or with a crop box, still gets its header at the top and upright. The text is added on top of the page, and everything else stays as it was, including selectable text, links and form fields. The preview is made from the real output, page by page.',
      'The limits. The text is Helvetica at 9 points in black, one line per slot, about 10 mm from the edge, and the size and font are fixed. Helvetica in a PDF covers Western European letters only, so other characters print as ? and the page lists them before you download. Long slots on the same edge can overlap; the tool does not shorten them. Every page gets the same header and footer. A password-protected PDF has to be unlocked first.',
    ],
  },
};

export default copy;
