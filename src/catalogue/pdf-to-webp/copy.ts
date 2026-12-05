import type { ToolCopy } from '../types';

/** PDF to WebP: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'PDF to WebP: Convert PDF Pages to WebP Images | YappyKit',
  seoDescription:
    'Convert every page of a PDF into a WebP image for the web or for print, as a small file or with sharp text. Download one page or all as a .zip. No upload.',
  heroTitle: 'PDF to WebP',
  heroNote:
    'Turn each page of a PDF into a WebP image, usually smaller than a JPEG that looks the same. Choose what the pictures are for. The PDF is converted in your browser.',
  content: {
    howItWorks: [
      'The PDF is opened by pdf.js in this tab. Each page is drawn at the resolution its use needs: 150 DPI for screens and the web, 300 DPI for printing.',
      'The browser then saves each drawn page as WebP at the quality you chose. Pages are done one at a time, so a long document never holds all its pictures in memory at once.',
      'Before anything is converted, the page checks that this browser can really write WebP. Some cannot, and would quietly hand back PNG instead.',
    ],
    steps: [
      'Choose a PDF, or paste one with Ctrl+V.',
      'Pick what the pictures are for: Screen or web, or Printing.',
      'Pick what matters more: Smallest file, Balanced or Sharpest text.',
      'Press Convert to WebP, then download single pages or all of them as a .zip.',
    ],
    tips: [
      'Balanced suits most documents. Choose Sharpest text for pages with small print, such as contracts or tables.',
      'Smallest file is for photos and slides with large type, where a little softness in the fine detail does not matter.',
      'If your browser cannot write WebP, which is the case in Safari, use PDF to Images for JPEG or PNG.',
      'Files are named after the PDF and the page, such as report-p3.webp, so they sort in page order.',
    ],
    faqs: [
      { q: 'Why WebP instead of JPEG or PNG?', a: 'WebP usually makes a smaller file than JPEG for the same look, and it is supported by every current browser. PDF to Images already offers JPEG and PNG; this tool exists for WebP.' },
      { q: 'Why does it say my browser cannot save WebP?', a: 'Saving WebP from a web page depends on the browser. Chrome, Edge and Firefox can. Safari can show WebP images but, asked to make one, returns a PNG instead. The page checks for this first rather than giving you PNG files named .webp.' },
      { q: 'What resolution are the pictures?', a: 'Screen or web draws pages at 150 DPI, so an A4 page is about 1240 by 1754 pixels. Printing draws them at 300 DPI, about 2480 by 3508. Very large pages are reduced to stay within what a browser can draw.' },
      { q: 'Is my PDF uploaded?', a: 'No. The PDF is opened and every page is converted inside your browser tab.' },
      { q: 'Does the text stay selectable?', a: 'No. A WebP is a picture of the page. To keep text you can copy, use PDF to Text or keep the PDF.' },
    ],
  },
  article: {
    heading: 'Why PDF pages make good WebP files, and why some browsers cannot make them',
    paragraphs: [
      'A page of a PDF turned into an image is mostly flat colour with sharp edges: white paper, black letters, perhaps a chart. JPEG was designed for photographs and handles that kind of picture badly. It blurs and rings around the edges of letters, and it needs a high quality setting, and so a large file, to keep text clean. PNG keeps the edges perfect but is large for any page with a photo on it. WebP sits between them. Its lossy mode is a newer design than JPEG’s and usually makes a smaller file for the same look, which is why it is a common choice for images on web pages.',
      'The tool asks two questions, both about the result. The first is what the pictures are for. Screen or web draws each page at 150 dots per inch, so an A4 page comes out at about 1240 by 1754 pixels, which reads well on any display. Printing draws at 300 dots per inch, the usual print minimum, about 2480 by 3508 for A4. These are the same choices and the same numbers as PDF to Images. Very large pages, such as posters, are reduced to stay within 4,000 pixels on the long side, because browsers start to fail at drawing larger canvases.',
      'The second question is what matters more. Smallest file saves at quality 0.6, Balanced at 0.8 and Sharpest text at 0.95, on WebP’s scale from 0 to 1. Lowering the quality throws away fine detail first, and in a document the finest detail is small type. That is why the top choice is named for text: on a page of nine-point print, Sharpest text keeps the letters crisp, while Smallest file is fine for slides with large type and photos.',
      'The conversion itself is done by the browser’s own canvas, and that has a trap. When a browser is asked to save a format it cannot write, it does not report an error. It quietly saves a PNG instead. Safari behaves this way with WebP: it can show WebP images but not make them. So the page tests the browser before you start by saving a single pixel as WebP and reading back the type of what came out, and it checks each page again as it converts. If WebP is not available, it says so and points you to PDF to Images, rather than handing you PNG files with a .webp name.',
      'The limits follow from turning pages into pictures. Text in a WebP cannot be selected, searched or copied. Links and form fields are gone. Each page is drawn and saved one at a time, so memory stays low, but the finished pictures are kept in the tab until you leave, so a very long document at print resolution can still use a lot of memory on a phone.',
    ],
  },
};

export default copy;
