import type { ToolCopy } from '../types';

/** Extract PDF Pages: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Extract Pages from a PDF: Save Chosen Pages as a New PDF | YappyKit',
  seoDescription:
    'Pick pages by clicking them or typing 1-3, 7, 10- and save just those pages as a new PDF. Text stays selectable. Runs in your browser, so nothing is uploaded.',
  heroTitle: 'Extract Pages from a PDF',
  heroNote:
    'Choose the pages you need and save them as a new PDF, leaving the rest behind. The file is read in this browser tab and is not uploaded.',
  content: {
    howItWorks: [
      'Each page shows as a small picture. Click the pages you want to keep, or type them as you would in a print dialog: 1-3, 7, 10-. The box and the pictures always agree.',
      'The chosen pages are copied into a new PDF in their original order. Each page is copied exactly, with its own text, fonts, images and size, so nothing loses quality.',
      'Everything runs in your browser. The PDF is never sent anywhere.',
    ],
    steps: [
      'Choose a PDF, or paste one with Ctrl+V.',
      'Click the pages to keep, or type them in Pages to keep.',
      'Press Extract and download the new PDF.',
    ],
    tips: [
      '10- means page 10 to the end, and -3 means pages 1 to 3.',
      'The pages come out in document order. To put them in a different order, use the PDF splitter, which keeps the order you type, or the reorder tool.',
      'To make one file per page instead of one file of all the pages, use the PDF splitter.',
      'Bookmarks and fillable form fields do not come across. The tool tells you if the PDF has either.',
    ],
    faqs: [
      {
        q: 'How do I save only some pages of a PDF?',
        a: 'Choose the PDF, click the pages you want, or type them as 2-4, 9, and press Extract. The download holds only those pages.',
      },
      {
        q: 'Is the extracted text still selectable?',
        a: 'Yes. Pages are copied as they are, not turned into images. Text can still be selected, searched and copied, and links to websites still work.',
      },
      {
        q: 'Is the PDF uploaded to a server?',
        a: 'No. The PDF is opened and written by your browser. Nothing is uploaded, and the page keeps working with the network switched off once it has loaded.',
      },
      {
        q: 'What is the difference between this and Split PDF?',
        a: 'This tool keeps a set of pages in their original order, chosen by clicking. Split PDF works from a typed list, keeps the order and repeats you type, and can also write one file per page or split by file size.',
      },
    ],
  },
  article: {
    heading: 'Taking pages out of a PDF without changing them',
    paragraphs: [
      'People extract pages for ordinary reasons. A form portal wants only the signed page of a contract. A teacher wants chapter three of a long handout. An accountant needs the two pages of a statement that show one transaction. In each case the job is the same: a new PDF that holds some pages of the old one and nothing else.',
      'The most important thing such a tool can do is leave the pages alone. Some tools print the PDF to images and back, which turns crisp text into a blurry picture of text and makes the file larger. This one copies each chosen page object for object with pdf-lib. The drawing commands, the fonts and the images are the same bytes as before, so the extracted page looks and behaves exactly like the original, down to selectable text.',
      'Choosing pages works two ways at once. The thumbnails are best for a short document, where you can see which page holds the chart you need. The range box is best for a long one, where typing 40-55 beats clicking sixteen times. The box understands the notation a print dialog uses, plus an open end: 10- means from page 10 to the last page. A click on a thumbnail rewrites the box, so you can mix both ways.',
      'Links get some care. A link to another page in the PDF points at that page object, and a plain copy would bring the target page along, hidden, even if you did not choose it. The tool points such links at the new copy of their page, or removes them when their page was not extracted. Links to websites stay as they were.',
      'What does not come across is anything that belongs to the whole document rather than a page. Bookmarks are lost, and a fillable form stops being fillable, although what was typed in it still shows. Attachments and accessibility tags are not copied either. The title and author are kept. If the PDF has a password, remove it first.',
    ],
  },
};

export default copy;
