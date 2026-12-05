import type { ToolCopy } from '../types';

/** Add Page Numbers to a PDF: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Add Page Numbers to a PDF Online, Free | YappyKit',
  seoDescription:
    'Number the pages of a PDF as 1, Page 1 of 4, 1 / 4 or - 1 -, at any corner, from any start number, with the cover left blank. Runs in your browser, no upload.',
  heroTitle: 'Add Page Numbers to a PDF',
  heroNote:
    'Number every page of a PDF in the style and corner you choose, starting from any number, with an option to leave the cover blank. The file never leaves your device.',
  content: {
    howItWorks: [
      'The PDF is opened in a background worker. Each page gets one short line of text in Helvetica, drawn on top of what is already there. Nothing else on the page changes.',
      'The number is placed from the edges of the page as you see it on screen. A page saved sideways with a rotation setting, or one with a crop box, still gets its number upright and inside the visible area.',
      'The preview is the real result: the chosen page is made with your settings and drawn from the new file.',
    ],
    steps: [
      'Choose a PDF, drop it on the file box, or paste one with Ctrl+V.',
      'Pick a format, such as Page 1 of 4, and where on the page it goes.',
      'Set the start number, and tick the box if page 1 is a cover that should stay blank.',
      'Check the preview, then press Download PDF.',
    ],
    tips: [
      'A chapter that continues a longer report can start at its real page number, for example 41.',
      'With the cover left blank, the count starts on page 2 and the "of" total leaves the cover out, so a 10-page file reads Page 1 of 9 to Page 9 of 9.',
      'Use the preview page box to check the last page as well as the first.',
    ],
    faqs: [
      {
        q: 'Will the numbers cover my text?',
        a: 'They sit about 10 mm from the edge, where most documents have a margin. If your pages have text right to the edge, pick another corner, or add white space first with Add Margins to a PDF.',
      },
      {
        q: 'Does this change the rest of my PDF?',
        a: 'No. The number is added to each page and everything else stays as it was: the text stays selectable, links still work and form fields can still be filled in.',
      },
      {
        q: 'Can I number only some pages?',
        a: 'You can leave the first page out. To number a different set, split the PDF into parts with Split a PDF, number the part you need, and merge them back with Merge PDFs.',
      },
      {
        q: 'Is my PDF uploaded?',
        a: 'No. The file is read and changed inside this browser tab, and the new copy is saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'Page numbers that land in the right place on every page',
    paragraphs: [
      'A document without page numbers is hard to discuss. "See the table on page 7" only works if page 7 says it is page 7. Exports from scanners, phone apps and some design tools come out without numbers, and so do PDFs made by merging several files. This tool adds them after the fact: one short line on each page, in the format and position you choose.',
      'There are four formats. A bare number (7) is the quietest. Page 7 of 12 tells a reader at once whether anything is missing, which matters for contracts and forms that get printed and handed round. 7 / 12 says the same in less space. The dashed style (- 7 -) is the traditional look for books and reports. Each can sit at any of six places: the left, centre or right of the top or bottom edge.',
      'Two settings cover the common special cases. The start number lets a section that continues a longer document keep its real numbering, so a chapter that begins on page 41 can start at 41. Leaving the first page unnumbered is for a cover or title page. The count then starts at 1 on the second page, and the total in Page 1 of N leaves the cover out.',
      'Placement is worked out from the page as a viewer shows it. A PDF page can carry a rotation setting, which scanners often use for landscape pages, and a crop box that hides part of the page. A number placed without allowing for these can come out sideways or outside the visible area. Here, the bottom centre is the bottom centre you see on screen, and the preview shows the real output, drawn from the new file.',
      'The limits. Numbers are set in Helvetica at 10 points in black, about 10 mm from the edge, and those are not adjustable. They are drawn on top of the page, so a page with content right at the edge can have the number overlap it. Roman numerals and letters (i, ii, A-1) are not offered. The numbers are ordinary text added to the page, not the PDF page labels some viewers show in their page box. A password-protected PDF has to be unlocked first.',
    ],
  },
};

export default copy;
