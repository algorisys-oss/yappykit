import type { ToolCopy } from '../types';

/** Compress PDF to 50 KB: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Compress PDF to 50 KB: Free, No Upload | YappyKit',
  seoDescription:
    'Get a scanned PDF under 50 KB for an application form. The best quality that fits is found for you, and the file never leaves your device.',
  heroTitle: 'Compress a PDF to 50 KB',
  heroNote:
    'Choose a PDF and press Compress. This page searches for the best quality that fits under 50 KB. The document is processed on your device and never uploaded.',
  content: {
    howItWorks: [
      'Fifty kilobytes is one of the tightest limits a form will set, and it is usually meant for one page: a caste or income certificate, an ID card, a signed declaration. This page opens with Under 50 KB already chosen.',
      'Each page is rendered at 200 DPI, then saved as a JPEG inside a new PDF. A binary search lowers the JPEG quality and the resolution step by step until it finds the largest version that still fits under 50 KB, so you get the sharpest file the limit allows.',
      'The search stops at 80 DPI and a JPEG quality of 0.3. Below that, small print on a certificate stops being readable, and a file that fits but cannot be read is still a rejected application. If 50 KB is out of reach, the page tells you the smallest readable size instead.',
    ],
    steps: [
      'Choose the PDF, or drop or paste it onto the page.',
      'Check the warning: if the PDF has selectable text, it will become part of the picture.',
      'Leave Under 50 KB selected and press Compress.',
      'Download the result, open it and zoom in to check that every line is readable before you upload it.',
    ],
    tips: [
      'One page is the realistic size for 50 KB. If your file has a blank back page or an instructions page, delete it first.',
      'Crop away wide scanner margins before compressing. Fewer pixels of empty paper leave more of the budget for the text.',
      'This page counts 1 KB as 1,024 bytes, so Under 50 KB means at most 51,200 bytes. A portal that counts in thousands allows 50,000. If yours rejects a file this page says fits, remove a page or crop it and compress again.',
      'Keep your original. The compressed copy is for the upload, not for your records.',
    ],
    faqs: [
      {
        q: 'How do I make a PDF smaller than 50 KB?',
        a: 'Choose the file here and press Compress with Under 50 KB selected. The page finds the highest quality that fits and offers it for download. If the document cannot get under 50 KB while staying readable, you are told the smallest readable size, so you know to remove pages or crop.',
      },
      {
        q: 'Why can it not reach 50 KB for my document?',
        a: 'Usually because there are too many pages. Fifty kilobytes shared across four A4 pages is about 12.5 KB a page, which is too little for readable text at any resolution this page allows. Split the document, or delete the pages the form does not ask for.',
      },
      {
        q: 'Is my document uploaded?',
        a: 'No. The PDF is read, rendered and rebuilt inside this browser tab on your device. No request carries your file, which you can check on the Network tab of your browser’s developer tools.',
      },
      {
        q: 'Will the text still be selectable?',
        a: 'No. Reaching a hard size means saving each page as an image. A scanned certificate never had selectable text, so nothing changes. For a typed document, keep the original as well.',
      },
    ],
  },
  article: {
    heading: 'What fits in 50 KB, worked out page by page',
    paragraphs: [
      'The quickest way to know whether 50 KB is realistic is to divide it by your page count. This page treats 50 KB as 51,200 bytes. One page gets all of it. Two pages get 25,600 bytes each. Four pages get 12,800 bytes each, and at that point even the lowest settings this page allows rarely leave text readable.',
      'Now think about what a page is made of. An A4 sheet is 8.27 by 11.69 inches. Rendered at 200 DPI it is 1654 by 2339 pixels, close to 3.9 million pixels. At 80 DPI, the lowest resolution this page will go to, it is 662 by 935 pixels, about 0.62 million. The search moves between those two ends, lowering the JPEG quality as well, and keeps the largest version that still fits.',
      'Take a typical case: a one-page income certificate scanned on a phone at 1.4 MB. With Under 50 KB selected, the search starts at full resolution and high quality, finds that far too big, and halves its way down. It ends on the largest combination under 51,200 bytes and tells you the resolution it used, for example Rendered at 120 DPI. Open the result and zoom in on the smallest print, usually the seal and the serial number, because that is what a clerk checks.',
      'If the same scan has a second page with the issuing office’s notes, the budget halves. Ask whether the form wants that page. If not, remove it with the Delete Pages tool first and compress the single page. If the page carries a wide grey border from the scanner, crop it: every pixel of empty paper costs bytes that the text could have used.',
      'Two honest limits. First, a PDF with selectable text loses it, because the page becomes a picture. The page warns you before you compress. Second, the way kilobytes are counted differs. This page uses 1,024 bytes per kilobyte, like Windows and most portals. A portal that uses 1,000 allows 50,000 bytes, so a file of 50,900 bytes passes here and fails there. If that happens, remove a page or crop and run it again.',
    ],
  },
};

export default copy;
