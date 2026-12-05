import type { ToolCopy } from '../types';

/** PDF Screenshot: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'PDF Screenshot: Save a Page or Region as PNG | YappyKit',
  seoDescription:
    'Capture one PDF page, or a part of it you drag out, as a sharp PNG for a screen, a slide or print. See the exact pixel size first. Nothing is uploaded.',
  heroTitle: 'PDF Screenshot',
  heroNote:
    'Save a PDF page, or just the part you drag out, as a PNG. Pick what it is for and see the pixel size before you save. The file is not uploaded.',
  content: {
    howItWorks: [
      'The PDF is opened by pdf.js in this tab and the page is shown for choosing. Drag across it to mark a region, or leave it to capture the whole page.',
      'When you save, the page is drawn again from the PDF at the sharpness you chose. Text and lines in the PNG are as crisp as the PDF allows, not an enlarged copy of the screen.',
      'The exact width and height in pixels are shown before you save, and they change as you change the region or the sharpness.',
    ],
    steps: [
      'Choose a PDF, or paste one with Ctrl+V.',
      'Go to the page you want with the arrows or the page number box.',
      'Drag across the page to capture only part of it, or skip this for the whole page.',
      'Pick Screen, Slide (2x) or Print (300 DPI), check the pixel size, and press Save PNG.',
    ],
    tips: [
      'Screen makes the picture the size the page looks on an ordinary display. Use it for chat messages and web pages.',
      'Slide (2x) doubles that, so a chart pasted into a deck stays sharp on a large or high density screen.',
      'Print (300 DPI) is for putting the picture into a document that will be printed.',
      'Drag again to replace the region, or press Use the whole page to go back to the full page.',
    ],
    faqs: [
      { q: 'Why not just take a normal screenshot?', a: 'A screenshot copies the screen, so its sharpness is limited to the zoom you happened to be at. Here the region is drawn fresh from the PDF at the size you choose, so a small chart can come out at print quality.' },
      { q: 'How big will the PNG be?', a: 'The page shows the width and height in pixels before you save. An A4 page is 794 by 1123 at Screen, 1587 by 2245 at Slide (2x) and 2480 by 3508 at Print (300 DPI).' },
      { q: 'Is there a size limit?', a: 'Yes. A capture is kept within 8,192 pixels on a side and about 16.7 million pixels in total, because past that some browsers make a blank image instead of an error. The page tells you when a capture was reduced to fit.' },
      { q: 'Is my PDF uploaded?', a: 'No. The PDF is opened and drawn inside your browser tab, and the PNG is made there too.' },
      { q: 'Can it capture several pages at once?', a: 'No, one page or one region at a time. To turn every page into a picture, use PDF to Images.' },
    ],
  },
  article: {
    heading: 'Capturing part of a PDF at a real resolution instead of the screen’s',
    paragraphs: [
      'The usual way to get a chart out of a PDF is a screenshot. It works, but the result is only as sharp as the screen was. If the chart filled a quarter of the window at 100% zoom, the screenshot might be 400 pixels wide, and pasted into a slide shown on a projector it turns soft and blurred. Zooming in before the screenshot helps, but then the chart no longer fits the window. The picture you want is in the PDF at any size; the screen is the bottleneck.',
      'This tool takes the screen out of the loop. The page you see is only for choosing what to capture. When you press Save, pdf.js draws the page again, from the PDF’s own instructions, at the resolution you picked. Lines and text are vector shapes in most PDFs, so they come out crisp at any size. Photos inside the PDF are the exception: they have a fixed number of pixels, and no tool can add detail they never had.',
      'The sharpness choices are named for where the picture is going, and each one is a resolution in dots per inch of paper. Screen is 96, the size the page appears on an ordinary display, so an A4 page becomes 794 by 1123 pixels. Slide (2x) is 192, twice as many pixels each way, which stays sharp on a high density screen or a projector. Print (300 DPI) is the usual minimum for printing, 2480 by 3508 for a full A4 page. A region gets the same treatment: a box one inch by half an inch comes out at 300 by 150 pixels at Print.',
      'A region is not cut out of a full-page drawing. The page is drawn shifted, so that only the marked box lands on a canvas exactly the size of the output. That matters on a large page: capturing a small corner of an A0 poster at 300 DPI would otherwise need a canvas of more than a hundred million pixels just to throw most of it away. Captures are still capped at 8,192 pixels on a side and about 16.7 million in total. Past that limit Safari silently returns a blank image, so the tool shrinks the capture instead and says so next to the pixel size.',
      'Some limits are worth knowing. One page or one region is captured at a time; for every page, use PDF to Images. The output is always PNG, which keeps text edges clean but makes larger files than JPEG for photographs. A password-protected PDF needs its password removed first. And dragging on a touch screen marks a region rather than scrolling, so on a phone scroll beside the page, not on it.',
    ],
  },
};

export default copy;
