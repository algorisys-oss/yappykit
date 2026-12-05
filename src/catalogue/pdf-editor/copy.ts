import type { ToolCopy } from '../types';

/** PDF Editor: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'PDF Editor: Mark Up, Rotate, Reorder and Delete Pages | YappyKit',
  seoDescription:
    'Add text, highlights, boxes, arrows and pen marks to a PDF, and rotate, reorder or delete its pages, all in one pass with undo. Runs in your browser; nothing is uploaded.',
  heroTitle: 'PDF Editor',
  heroNote:
    'Mark up pages with text, highlights, shapes and a pen, and turn, reorder or delete pages, then save one copy. The PDF stays in this browser tab.',
  content: {
    howItWorks: [
      'The editor has two halves. On the page, you add marks: text boxes, highlights, boxes, lines, arrows and freehand pen strokes, each movable and resizable by dragging, with the keyboard, or by typing its position in points. In the page list, you turn pages a quarter at a time, move them up or down, or delete them.',
      'Both halves share one undo history. Undo takes back a deleted page as readily as a misplaced arrow, in the order you did things.',
      'When you save, the marks are drawn into the content of their pages and the pages are put in their new order, in a background thread of your browser. The file is changed in place rather than rebuilt, so its title, author, bookmarks and form fields stay.',
    ],
    steps: [
      'Choose the PDF, or paste it with Ctrl+V.',
      'Add marks: pick a tool and drag on the page, or press its Add button.',
      'In Pages, turn, move or delete pages with the buttons beside each one.',
      'Press Save the edited PDF and download the copy.',
    ],
    tips: [
      'Marks belong to their page. Move a page and its marks move with it; delete a page and its marks go too.',
      'A turned page takes its marks round with it, so place marks while the page is the right way up, then turn it.',
      'Every button has a keyboard equivalent, and every mark can be placed with Add and moved with the arrow keys, so the whole editor works without a mouse.',
      'The PDF stays in your browser; nothing is uploaded.',
    ],
    faqs: [
      { q: 'Can I edit the existing text in a PDF?', a: 'No. Changing text that is already in a PDF means rewriting the drawing instructions that place each letter, and that breaks spacing in most files. This editor adds marks on top and works with whole pages. To hide text, cover it with a box or a text box, and to remove it for good use a redaction tool.' },
      { q: 'Are the marks PDF comments?', a: 'No. They are drawn into the page itself, so they look the same and print in every reader. The trade-off is that a reader cannot list or delete them as comments later.' },
      { q: 'Does rotating a page lose quality?', a: 'No. Turning a page only changes its rotation setting. Nothing is redrawn or recompressed, and text stays selectable.' },
      { q: 'Is my PDF uploaded?', a: 'No. It is read, shown and written by JavaScript in this browser tab. Nothing is sent anywhere.' },
      { q: 'Can I add pages from another PDF?', a: 'Not here. Join the files with PDF Merge first, then open the merged file in the editor.' },
    ],
  },
  article: {
    heading: 'Editing a PDF in place: why page changes keep the bookmarks and marks follow their page',
    paragraphs: [
      'There are two ways to change the pages of a PDF in a browser. One builds a new, empty document and copies the chosen pages into it in the new order. That is simple, and it is how most merge and split tools work, but the new document inherits nothing that belongs to the file rather than to a page: the title, the author, the bookmarks and the fill-in form. The other changes the document in place. This editor does that: it takes every page out of the page tree and puts back the ones you kept, in your order, each with its new rotation. Everything that belongs to the document stays. A bookmark that pointed to a page you deleted is left pointing at nothing, and most readers simply ignore it.',
      'Rotation in a PDF is a setting on the page, not a change to its content. A page says, in effect, show me turned by 90 degrees. Turning a page here adds to whatever rotation it already had, so a scan that was stored sideways and shown upright stays correct when you turn it a further quarter. Because nothing is redrawn, turning never costs quality, and the text on the page stays selectable and searchable.',
      'Marks are tied to the page they were drawn on, not to a position in the document. Each one records the page it came from and a box in fractions of that page as it looked when you drew it. So moving a page to the end takes its highlights with it, deleting a page deletes its marks, and turning a page turns its marks too, because they were drawn in the page’s own orientation. When the file is written, the marks go into the page content through one transformation per page that accounts for its crop box and its original rotation. The page operations then apply on top. The page list and the marks share a single undo history of up to a hundred steps, so undo goes back in the order things happened, whether that was a page delete or a nudge with the arrow keys.',
      'Writing everything in one pass matters for the file, too. pdf-lib reads the document once, draws the marks, reorders the pages and saves once, so there is no chain of intermediate copies in memory, and the work happens in a background thread of your browser so the page stays responsive. The highlight is drawn with a multiply blend, as a real highlighter works, and text boxes use Helvetica, one of the fonts every PDF reader has built in.',
      'The honest limits: this is not a word processor for PDFs. Existing text cannot be retyped or deleted, only covered, and covered text can still be copied out of the file. Pages cannot be duplicated, and pages from other files cannot be added here; merge first. A page cannot be turned in the preview while you place marks on it, so place marks first and turn afterwards. Text boxes draw Western European characters only, and others print as question marks, which the page lists. A PDF with a password must be unlocked first, and a PDF that carries a digital signature loses that signature when it is saved again, as it would in any editor.',
    ],
  },
};

export default copy;
