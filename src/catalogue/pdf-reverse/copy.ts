import type { ToolCopy } from '../types';

/** Reverse PDF Page Order: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Reverse PDF Page Order: Last Page First in One Click | YappyKit',
  seoDescription:
    'Flip the page order of a PDF so the last page comes first, for scans fed in backwards or printers that stack face up. Runs in your browser, with no upload.',
  heroTitle: 'Reverse PDF Page Order',
  heroNote:
    'Turn a PDF that runs last page first back into the right order, or the other way round. The file stays in this browser tab.',
  content: {
    howItWorks: [
      'Choose a PDF and the pages show in their new order: the last page first, the first page last. Press the button and download the result.',
      'Pages are copied into the new file as they are. Nothing is redrawn, so text stays text and scans keep their quality.',
      'The PDF is read and written in your browser and never uploaded.',
    ],
    steps: [
      'Choose a PDF, or paste one with Ctrl+V.',
      'Check the new order in the pictures.',
      'Press Reverse the page order and download the PDF.',
    ],
    tips: [
      'A document scanned with the stack upside down usually comes out last page first. Reversing it fixes the order in one step.',
      'If only part of the document is backwards, use the PDF splitter and type that part as a backwards span, for example 1-4, 12-5, 13-.',
      'To merge a file of fronts with a file of backs scanned in reverse, use Interleave PDF Pages, which can reverse the backs as it goes.',
      'Bookmarks are not carried into the new file.',
    ],
    faqs: [
      {
        q: 'How do I reverse the pages of a PDF?',
        a: 'Choose the PDF here and press Reverse the page order. The new PDF starts with what was the last page and ends with what was the first.',
      },
      {
        q: 'Why did my scan come out in reverse order?',
        a: 'Many document feeders take the sheet at the bottom of the stack first, or the stack went in face up. Either way the last page is scanned first.',
      },
      {
        q: 'Does reversing change the pages themselves?',
        a: 'No. Only the order changes. Each page keeps its text, images, size and rotation, and links between pages still lead to the right page.',
      },
      {
        q: 'Is my file uploaded?',
        a: 'No. The PDF never leaves your browser tab.',
      },
    ],
  },
  article: {
    heading: 'When a PDF runs backwards, and what reversing it changes',
    paragraphs: [
      'A PDF in reverse order is usually the result of paper going through a machine. A scanner with a document feeder may pull the bottom sheet first, so a stack put in face up comes out last page first. A printer that delivers sheets face up leaves page 1 at the bottom of the pile, and anyone who scans that pile again gets the same reversal. Reading such a file means scrolling to the end to start.',
      'Reversing the order is a simple job, and this tool keeps it that way. It reads the page list, writes a new PDF with the same pages from last to first, and copies each page exactly with pdf-lib. A page of text keeps real, selectable text. A scanned page keeps every pixel. Page sizes and turns stay with their pages, so a landscape chart is still landscape.',
      'Links inside the document keep working. In a PDF, a link to another page refers to that page itself, so after the reversal the link still leads to the same content, now at a different position. Links to websites are not touched.',
      'Sometimes only part of a document is backwards, such as the second half of a scan that was fed in two batches. Reversing the whole file would then break the half that was right. For that case the PDF splitter is the better tool: type the order you want, using a backwards span such as 12-5 for the reversed section. And when the fronts and backs of double-sided pages were scanned as two files, Interleave PDF Pages puts them together and can reverse the backs on the way.',
      'As with every page tool here, some document-wide features do not survive the copy. Bookmarks are not kept, a fillable form is no longer fillable although its contents still show, and attachments and accessibility tags are left behind. The title and author are kept. A password-protected PDF must be unlocked first.',
    ],
  },
};

export default copy;
