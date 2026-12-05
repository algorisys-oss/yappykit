import type { ToolCopy } from '../types';

/** Duplicate PDF Pages: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Duplicate PDF Pages: Repeat Pages for One Print Job | YappyKit',
  seoDescription:
    'Repeat chosen pages of a PDF two, three or more times in place, so one print job gives every copy you need. Runs in your browser and nothing is uploaded.',
  heroTitle: 'Duplicate PDF Pages',
  heroNote:
    'Make extra copies of chosen pages inside the PDF itself, so one print gives you three sign-up sheets or two copies of a form. The file stays in this browser tab.',
  content: {
    howItWorks: [
      'Click the pages to copy, or type them, and set how many copies of each you want. The original counts as one, so 3 means each chosen page appears three times in a row.',
      'The copies sit right after the page they copy. Pages you did not choose stay once, in their place.',
      'The copies share the original page’s content inside the file, so three copies of a page do not make the file three times bigger. Everything runs in your browser.',
    ],
    steps: [
      'Choose a PDF, or paste one with Ctrl+V.',
      'Click the pages to copy, or type them in Pages to copy.',
      'Set Copies of each chosen page.',
      'Press Duplicate pages and download the PDF.',
    ],
    tips: [
      'A print dialog’s copies setting repeats the whole document. This repeats only the pages you choose, for example the sign-in sheet at the back of an agenda.',
      'Type 1-3 with 2 copies to get 1, 1, 2, 2, 3, 3: each page doubled in place, ready for a handout.',
      'The new file can be printed double-sided as normal. With an odd number of pages per set, check where the backs fall first.',
      'Copies can go up to 50 per page.',
    ],
    faqs: [
      {
        q: 'How do I print three copies of one page in a single print job?',
        a: 'Choose the PDF, click that page, set Copies of each chosen page to 3 and press Duplicate pages. The new PDF has the page three times, so printing it once gives three copies.',
      },
      {
        q: 'Does duplicating pages make the file much bigger?',
        a: 'Very little. Each copy is a new page entry that points at the same content as the original, so the text and images are stored once.',
      },
      {
        q: 'Can I give each copy a different rotation or order afterwards?',
        a: 'Yes. Open the new PDF in Reorder PDF Pages. Each copy is a page of its own there and can be moved or turned on its own.',
      },
      {
        q: 'Is the PDF uploaded?',
        a: 'No. It is read and written by your browser, and nothing is sent to a server.',
      },
    ],
  },
  article: {
    heading: 'Repeating a page inside a PDF, and why it costs almost nothing',
    paragraphs: [
      'There are many small jobs where you need the same page several times in one document. A meeting agenda with a sign-in sheet that needs three copies. A form that has to be handed in twice. A label sheet or a ticket page printed four times. The copies setting in a print dialog repeats the entire document, which wastes paper when only one page needs repeating. Putting the extra copies into the PDF itself solves that: one print run, exactly the pages you need.',
      'This tool places the copies directly after the page they copy, so the order of the document is kept. If you choose page 1 with three copies in a four-page file, the new file runs 1, 1, 1, 2, 3, 4. You choose pages by clicking their pictures or by typing them, as in a print dialog: 1, 5-6. The number you set includes the original, which is how people tend to count copies.',
      'A PDF page is a small entry that points at its content: the drawing commands, fonts and images. Each copy made here is a new page entry pointing at the same content as the original. Nothing is stored twice, so a document with a page repeated ten times is barely bigger than the original. And because the content is shared rather than redrawn, every copy is as sharp as the first.',
      'Each copy is still a real page of its own. If you open the result in the reorder tool you can move one copy or turn it without changing the others. Links on a copied page work as they did on the original; a link to another page leads to that page.',
      'The new PDF is built by copying pages with pdf-lib, which means document-wide features are not carried across. Bookmarks are lost, and fillable form fields stop being fillable, although what was typed in them still shows on every copy. The title and author are kept. A password-protected PDF must be unlocked first.',
    ],
  },
};

export default copy;
