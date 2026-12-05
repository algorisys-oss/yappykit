import type { ToolCopy } from '../types';

/** PDF Annotator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'PDF Annotator: Highlight, Draw and Add Text to a PDF | YappyKit',
  seoDescription:
    'Add text, highlights, boxes, lines, arrows and freehand pen marks to any page of a PDF, with undo. Runs in your browser: the PDF is not uploaded.',
  heroTitle: 'PDF Annotator',
  heroNote:
    'Mark up a PDF with text, highlights, boxes, arrows and a pen, then save a copy. The marks are drawn into the pages. The PDF stays in this browser tab.',
  content: {
    howItWorks: [
      'Each page is shown by pdf.js, the engine Firefox uses to display PDFs. Pick a tool and drag on the page: across lines to highlight them, from corner to corner for a box, from tail to tip for an arrow. The pen follows a mouse, a stylus or a finger.',
      'Every mark can be moved and resized afterwards. Drag it or its corner handle, use the arrow keys, or type its position and size in points. Undo and Redo step back and forward through every change, and Ctrl+Z works too.',
      'When you save, the marks are drawn into the content of each page with pdf-lib, in a background thread of your browser. Highlights use a multiply blend, so the text under them stays black, as it does under a real highlighter.',
    ],
    steps: [
      'Choose the PDF, or paste it with Ctrl+V.',
      'Pick a tool and drag on the page, or press its Add button to place one with the keyboard.',
      'Select a mark to move it, resize it, change its colour or edit its text.',
      'Press Save the annotated PDF and download the copy.',
    ],
    tips: [
      'Choose the colour before you draw, or select a mark and change it afterwards.',
      'With the Text tool, a single click puts a text box where you clicked. This is a quick way to fill in a form that has no fillable fields.',
      'Hold Shift with an arrow key to resize the selected mark, and Alt to take bigger steps.',
      'The PDF stays in your browser; nothing is uploaded.',
    ],
    faqs: [
      { q: 'Are these real PDF comments?', a: 'No. The marks are drawn into the page itself rather than added as comment annotations. They look the same in every PDF reader and they print, but a reader cannot list, hide or delete them as comments later.' },
      { q: 'Can I undo a mark?', a: 'Yes. Undo steps back one change at a time, including moves and deletions, and Redo steps forward again. Ctrl+Z and Ctrl+Shift+Z work when you are not typing in a field.' },
      { q: 'Is my PDF uploaded?', a: 'No. The pages are drawn and the marks are written by JavaScript in this browser tab. Nothing is sent anywhere.' },
      { q: 'Can I annotate a password-protected PDF?', a: 'Not while it is locked. Remove the password with the password tool first, then open it here.' },
      { q: 'Can I edit the text that is already in the PDF?', a: 'No. This tool adds marks on top of the page. To cover a word, draw a box or add a text box over it, but the original text is still in the file underneath. To remove text for good, use a redaction tool.' },
    ],
  },
  article: {
    heading: 'Drawing marks into the page instead of adding PDF comments, and why the highlight multiplies',
    paragraphs: [
      'A PDF can carry marks in two ways. The first is annotations: separate objects that sit above the page, such as sticky notes, highlights and ink, which a reader lists as comments and can hide, edit or delete. The second is page content: the same drawing instructions that put the text and pictures on the page in the first place. Annotations are the more flexible choice, but how they look depends on the reader. Some viewers draw a highlight annotation without the appearance the file describes, some hide comments when printing by default, and a few phone viewers ignore them entirely. This tool writes into the page content, so what you saved is what every reader shows and prints. The cost is that the marks cannot be managed as comments later, and the page says so.',
      'Every mark is stored while you work as a box measured in fractions of the page as you see it, with the origin at the top left. That is what lets a mark be dragged on a preview of any size, moved with the arrow keys in steps of half a percent of the page, or typed in points. A line or arrow also remembers which corner of its box it starts from, so stretching the box keeps the arrow pointing the same way. A pen stroke keeps its points relative to its box, so it stretches with the box as well. Undo keeps up to a hundred steps, and a drag counts as one step however many small moves it took.',
      'Writing the marks into the file needs one more conversion. A page in a PDF has its own coordinate space with the origin at the bottom left, and the visible area, the crop box, need not start at that origin. A page can also carry a rotation flag, so a page you see in landscape may be stored in portrait and turned when shown. Scanned documents do both all the time. The tool draws each page’s marks inside one transformation that undoes the rotation and the offset, so a mark placed at the top right of what you see lands at the top right of the printed page. pdf-lib wraps the original content of the page in its own saved graphics state first, so settings left over from the original drawing cannot change the colour or position of the new marks.',
      'The highlight is a yellow rectangle drawn with the multiply blend mode at 60 percent opacity. Multiply works like a transparent ink: white paper turns yellow, and black text stays black, because black multiplied by anything is black. A plain semi-transparent rectangle would instead lay a yellow film over the text and turn it a muddy olive. Readers that do not support blend modes still show the text through the 60 percent opacity. Text boxes are set in Helvetica, one of the fonts every PDF reader has built in, and wrap to the width of their box.',
      'The limits are plain. Marks cannot be edited as comments once saved, although you can open the saved copy and add more. Text in the PDF cannot be changed or deleted, only covered, and covered text can still be selected and copied from the file. The built-in font draws Western European characters, so other scripts typed into a text box print as question marks, and the page names them. A PDF locked with a password has to be unlocked first. The size of every page is read when the file opens, so a document of several hundred pages takes a few seconds before the first page appears.',
    ],
  },
};

export default copy;
