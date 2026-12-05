import type { ToolCopy } from '../types';

/** PDF Page Dimensions: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'PDF Page Size Checker: Dimensions in mm, Inches and Points | YappyKit',
  seoDescription:
    'See every page size in a PDF in points, millimetres and inches, with the paper name (A4, Letter, Legal), orientation, rotation and the pages that differ. No upload.',
  heroTitle: 'PDF Page Dimensions',
  heroNote:
    'Choose a PDF to see the size of every page in points, millimetres and inches, its paper name and orientation, and which pages differ from the rest. Read on this device, never uploaded.',
  content: {
    howItWorks: [
      'Each page in a PDF stores its size as a rectangle in points, where one point is 1/72 of an inch. This tool reads the CropBox, the area a viewer shows, and falls back to the MediaBox when a page has no CropBox.',
      'The size is converted to millimetres and inches and compared with common paper sizes: A3, A4, A5, A6, B4, B5, Letter, Legal, Tabloid and Executive. A page gets a paper name when both sides are within 1 mm of it.',
      'Orientation is worked out after the page’s rotation, because a viewer turns a page by its /Rotate value before showing it. The most common size and orientation is taken as the document’s usual size, and every page that differs is flagged.',
    ],
    steps: [
      'Choose a PDF, drop it on the page, or paste one.',
      'Read the summary: the usual page size and whether any pages differ.',
      'Check the table for each page’s size in points, millimetres and inches, its paper name, orientation and rotation.',
      'Look at the flagged pages before you print or send the file to a print shop.',
    ],
    tips: [
      'A document scanned on a US scanner and merged into an A4 report often has a few Letter pages. They are 6 mm wider and 18 mm shorter than A4, and they print with a margin or get scaled.',
      'A rotation of 90 or 270 turns a portrait page into a landscape one on screen. The stored size stays the same.',
      'Print shops often ask for bleed. A PDF with bleed has a larger MediaBox than its finished size, and the CropBox or TrimBox gives the finished size.',
    ],
    faqs: [
      {
        q: 'Is my PDF uploaded?',
        a: 'No. The file is read by JavaScript in this tab, in a background worker. Nothing is sent to a server.',
      },
      {
        q: 'Why is my A4 page 595.28 by 841.89 points?',
        a: 'A4 is 210 by 297 mm. A point is 1/72 inch and an inch is 25.4 mm, so 210 mm is 595.28 points and 297 mm is 841.89 points. Many programs round this to 595 by 842, which is still well within the 1 mm tolerance.',
      },
      {
        q: 'Why does a page show as landscape when its width is smaller than its height?',
        a: 'The page has a rotation of 90 or 270 degrees. Viewers apply the rotation before showing the page, so it appears landscape. The table shows both the stored size and the rotation.',
      },
      {
        q: 'Why does a page have no paper name?',
        a: 'Its size is not within 1 mm of any of the paper sizes the tool knows. Custom sizes, slides and pages with bleed often fall into this group. The exact size is still shown in all three units.',
      },
    ],
  },
  article: {
    heading: 'Finding the one Letter page in an A4 document',
    paragraphs: [
      'A report goes to the printer as an A4 PDF, and one page comes back with a white strip along the bottom. The usual cause is a page that is not A4 at all. Someone scanned a signed form in the US, or exported a chart from a program set to Letter, and the merged file now holds pages of two sizes. Opening the PDF here shows every page in one table, and the odd one is flagged.',
      'For a clean four-page report made on A4, every row reads 595.28 by 841.89 pt, 210 by 297 mm and 8.27 by 11.69 in, A4, portrait, rotation 0. The summary says all pages are the same size. If page 3 were Letter, its row would read 612 by 792 pt, 215.9 by 279.4 mm and 8.5 by 11 in, and it would be marked as different from the rest.',
      'The size comes from the page’s CropBox, which is the area a viewer shows and a printer usually prints. When a page has no CropBox, the MediaBox is used, which is the full sheet. Paper names are matched within 1 mm on both sides, in either orientation, so a file that rounds A4 to 595 by 842 points is still called A4. Anything further away has no name, and its exact size is shown instead.',
      'Rotation needs care. A PDF can store a portrait page with a /Rotate value of 90, and every viewer then shows it as landscape. The table shows the stored size and the rotation, and it states the orientation as the viewer shows it. A page counts as different from the rest when its size as shown differs, so a landscape page in a portrait document is flagged even if its stored size is the same.',
      'The tool has limits. It reads the CropBox and MediaBox, not the TrimBox or BleedBox, so for print files with bleed the finished size may be smaller than the size shown. It knows ten common paper sizes and gives no name to the others. It reports sizes and does not change them; to make all pages one size, use a PDF editor or a print driver’s fit-to-page option.',
    ],
  },
};

export default copy;
