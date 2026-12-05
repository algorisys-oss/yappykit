import type { ToolCopy } from '../types';

/** N-up: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Print Multiple PDF Pages per Sheet (N-up), Free | YappyKit',
  seoDescription:
    'Put 2, 4, 6 or 9 PDF pages on each A4 or Letter sheet, in reading order, with optional gaps and borders. Text stays sharp. Runs in your browser, no upload.',
  heroTitle: 'Multiple PDF Pages per Sheet',
  heroNote:
    'Fit 2, 4, 6 or 9 pages of a PDF onto each sheet of A4 or Letter, to save paper or make handouts. The pages keep their text as text. Nothing is uploaded.',
  content: {
    howItWorks: [
      'The pages are laid out in a grid, left to right and then top to bottom, on new sheets of the paper you choose. The grid and the direction of the sheet are chosen to print the pages as large as possible.',
      'Each page is copied across as its drawing instructions, scaled down and centred in its cell, so text stays sharp and selectable. Nothing is turned into a picture.',
      'The summary tells you how many sheets come out and how large each page is printed, before anything is made. The work runs in a background worker in this tab.',
    ],
    steps: [
      'Choose a PDF, drop it on the file box, or paste one with Ctrl+V.',
      'Pick how many pages go on each sheet, and the paper.',
      'Choose whether to leave space between the pages and draw a border round each.',
      'Check the preview sheet by sheet, then press Download PDF.',
    ],
    tips: [
      'Two per sheet is the most readable: each A4 page prints at about 67%, a little under A5.',
      'Four per sheet prints each A4 page at a little under 50%, fine for slides and large type, small for body text.',
      'The border helps the reader see where one page ends when the pages have white edges.',
    ],
    faqs: [
      {
        q: 'Why is the sheet sideways for 2 pages?',
        a: 'Two upright pages side by side fit best on a landscape sheet. The tool tries every grid with the sheet both ways up and uses the one that prints the pages largest, so 2 and 6 per sheet usually come out landscape, and 4 and 9 upright.',
      },
      {
        q: 'Will links and form fields still work?',
        a: 'No. The sheets are new pages drawn from the old ones, so links and fillable fields do not come along. The page warns you when the file has any. The text stays selectable.',
      },
      {
        q: 'Can I print this double-sided?',
        a: 'Yes, like any PDF. For a booklet that folds, use PDF Booklet Maker instead, which puts the pages in the order a folded booklet needs.',
      },
      {
        q: 'Is my PDF uploaded?',
        a: 'No. The sheets are made inside this browser tab, and the result is saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'Several PDF pages on one sheet, to save paper or make handouts',
    paragraphs: [
      'Printing a 40-slide deck one slide per sheet uses 40 sheets. Printing it four to a sheet uses ten. This layout is called n-up: n pages of the original on each printed sheet. It is the standard way to make lecture handouts, proof a long document, or carry a reference copy without a thick stack of paper. Many print dialogs offer it, but not all, and a PDF that is already laid out can be emailed, shared or sent to a print shop as it is.',
      'Choose 2, 4, 6 or 9 pages per sheet, and A4 or Letter paper. The tool works out the grid and turns the sheet whichever way prints the pages largest: two upright pages go side by side on a landscape sheet, four go in a two by two grid on an upright sheet. Pages run in reading order, left to right and then top to bottom. A small outer margin keeps the pages inside what home printers can reach, and you can add space between pages and a thin border round each.',
      'Scale is the trade-off, and the summary states it. Two A4 pages on an A4 sheet print at about 67%, a little under A5, which is still comfortable to read. Four print at a little under 50%, and nine at about 30%, which suits slides and large headings rather than body text. The preview shows each sheet as it will print.',
      'The pages are copied with pdf-lib\'s embedPage as vector drawing instructions, not as pictures. Text stays sharp, can still be selected and searched, and the file stays small. A page saved sideways with a rotation setting is placed the way a viewer shows it, and a cropped page contributes only its visible part. Links, comments and form fields do not come across, because the sheets are new pages; the page warns you when the file has any.',
      'The limits. The grid is set from the first page\'s shape, so a document that mixes portrait and landscape pages gets some pages smaller in their cells. The order is always left to right, then top to bottom. Paper is A4 or Letter only. Links, form fields and bookmarks are lost. For a folded booklet, which needs a different page order, use the booklet maker. A password-protected PDF has to be unlocked first.',
    ],
  },
};

export default copy;
