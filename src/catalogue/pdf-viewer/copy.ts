import type { ToolCopy } from '../types';

/** PDF Viewer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'PDF Viewer Online: Open a PDF Without Uploading | YappyKit',
  seoDescription:
    'Open and read a PDF in your browser with zoom, page jumps, text search and the bookmarks outline. The file is opened in the tab and is not uploaded.',
  heroTitle: 'PDF Viewer',
  heroNote:
    'Open a PDF and read it here: zoom, jump to a page, search the text and follow the outline. The file stays on your device and is not uploaded.',
  content: {
    howItWorks: [
      'The PDF is opened by pdf.js, the engine Firefox uses to show PDFs, inside this browser tab. Nothing is sent anywhere, and the page keeps working offline once it has loaded.',
      'Every page is laid out at its real size straight away, but a page is only drawn when it scrolls close to view. Pages well out of view give their memory back, so a 400-page report opens as fast as a 4-page letter.',
      'Search reads the text layer of every page the first time you use it, then lists each page with a hit and marks the hits on the page.',
    ],
    steps: [
      'Choose a PDF, drop it on the file box, or paste one with Ctrl+V.',
      'Pick Fit width, Fit page or a percentage, or use the + and − buttons.',
      'Type a page number and press Enter, or click into the pages and use Page Up, Page Down, Home and End.',
      'Type a word in Search the text and press Enter. Click a page in the list to jump to it.',
    ],
    tips: [
      'If the PDF has bookmarks, they appear as an Outline beside the pages. Click an entry to jump to its page.',
      'A scanned PDF is a set of pictures, so search finds nothing in it. That is not a fault of the file.',
      'A password-protected PDF needs its password removed first. Password-protect a PDF can take it off if you know it.',
      'To keep a page as a picture, use PDF Screenshot. To compare two versions, use PDF Compare.',
    ],
    faqs: [
      { q: 'Is my PDF uploaded?', a: 'No. The file is read inside your browser tab. You can check with your browser’s network panel: nothing is sent when you open a file.' },
      { q: 'Why does search find nothing?', a: 'The PDF is probably a scan. Each page is a photograph, and a photograph has no text to search. Text recognition (OCR) is not something this site does.' },
      { q: 'Why is one match listed but not highlighted?', a: 'A PDF can store one phrase in several pieces. A match that crosses two pieces, such as a phrase that wraps onto the next line, is counted and listed by page, but the box is only drawn for a match inside one piece.' },
      { q: 'How far can I zoom?', a: 'From 25% to 400%. At high zoom on a high density screen, the page is drawn at the largest size browsers reliably allow, so it can look a little soft at 400% on a large page.' },
      { q: 'Can I fill in forms or add notes?', a: 'No. This is a viewer. Form fields and comments are shown as they appear in the file, but they cannot be edited here.' },
    ],
  },
  article: {
    heading: 'Why a PDF viewer in a browser tab only draws the pages you can see',
    paragraphs: [
      'A PDF page is not a picture. It is a list of drawing instructions: put this glyph here, fill this shape, place this image at this size. To show a page, a viewer has to run those instructions and paint the result into a bitmap. At ordinary zoom on a laptop screen, one A4 page is about 800 by 1100 pixels, which is a few megabytes of memory once it is painted. On a high density screen the same page needs four times as many pixels to look sharp.',
      'That is fine for one page and a problem for three hundred. A viewer that painted every page of a long report up front would ask the browser for well over a gigabyte, and a phone would close the tab. So this viewer works the other way round. When the file opens, it only reads each page’s size, which costs almost nothing, and lays out empty boxes of exactly those sizes. That is why the scroll bar is right from the start and the page does not jump as you read.',
      'A page is painted when its box comes within one screen height of the visible area, and it is released when it moves further away than that. Released means the bitmap is shrunk to nothing, so the browser can reuse the memory at once. However long the document, the cost stays close to the handful of pages around the one you are reading. The bitmap size has a ceiling too: no page canvas is allowed past 4,096 pixels on a side or about 16.7 million pixels in total, because past that Safari returns a blank canvas instead of an error.',
      'Zoom is measured the way desktop viewers measure it. At 100% an inch of paper is 96 screen pixels, so an A4 page is about 794 pixels wide. Fit width and Fit page work out the percentage from the space the viewer has, using the first page, so a single landscape page in the middle of a portrait document does not change the zoom as you scroll past it. When the zoom changes, the old drawing stays up until the new one is ready, so the page never flashes blank.',
      'Search uses the same text layer that PDF to Text reads. The first search reads every page’s text once; after that, searches are instant. Matches are counted per page and listed with a little context, and each match inside one stored piece of text gets a box on the page. The limits are honest ones. A scanned page has no text, so it has nothing to find. A phrase that the PDF stored in two pieces is counted and listed but not boxed. And the viewer only reads: it does not fill forms, add notes or save a changed file.',
    ],
  },
};

export default copy;
