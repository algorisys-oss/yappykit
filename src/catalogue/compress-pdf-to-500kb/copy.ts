import type { ToolCopy } from '../types';

/** Compress PDF to 500 KB: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Compress PDF to 500 KB: Free, No Upload | YappyKit',
  seoDescription:
    'Make a multi-page PDF smaller than 500 KB for an HR system, a court portal or an email. The best quality that fits is found, and nothing is uploaded.',
  heroTitle: 'Compress a PDF to 500 KB',
  heroNote:
    'Choose a PDF and press Compress. This page finds the best quality that fits under 500 KB. The document is processed on your device and never uploaded.',
  content: {
    howItWorks: [
      'Five hundred kilobytes is the roomy limit, set by HR systems, court e-filing, tender portals and some email gateways. It is meant for longer documents: a ten-page contract, a set of payslips, a scanned report. This page opens with Under 500 KB already chosen.',
      'Each page is rendered at 200 DPI and saved as a JPEG inside a new PDF. A binary search lowers the quality and the resolution until it finds the largest file that still fits under 500 KB, so you keep as much sharpness as the limit allows.',
      'The search never goes below 80 DPI or a JPEG quality of 0.3, because past that small print is unreadable. If the document is too long for 500 KB above that floor, the page says so and shows the smallest readable size.',
    ],
    steps: [
      'Choose the PDF, or drop or paste it onto the page.',
      'Read the warning if one appears: a PDF with selectable text will become a picture of that text.',
      'Leave Under 500 KB selected and press Compress. Long documents take a while.',
      'Download the result, open it and page through it before you upload or send it.',
    ],
    tips: [
      'Up to about twelve scanned pages fit comfortably. Past twenty, split the document or ask whether every page is needed.',
      'Check the size first. A PDF exported from Word or online banking is often under 500 KB already and is better left alone.',
      'This page counts 1 KB as 1,024 bytes, so Under 500 KB means at most 512,000 bytes. If a portal that counts in thousands rejects the file, compress again with Under 200 KB.',
      'Very long documents use a lot of memory in this tab. Close other heavy tabs on a phone.',
    ],
    faqs: [
      {
        q: 'How do I make a PDF smaller than 500 KB?',
        a: 'Choose the file here and press Compress with Under 500 KB selected. The page searches for the best quality that fits and offers the file for download, with its size and the resolution used.',
      },
      {
        q: 'How many pages fit in 500 KB?',
        a: 'Divide 512,000 bytes by the page count. Ten pages get about 51 KB each, enough for clear print. Twenty-five pages get about 20 KB each, which is tight for small text. The page tells you when a limit cannot be met.',
      },
      {
        q: 'Will my contract still have selectable text?',
        a: 'No. Reaching a fixed size means saving each page as an image, so the text becomes part of the picture and can no longer be searched or copied. Keep the original for your records and use the compressed copy only for the upload.',
      },
      {
        q: 'Is my document uploaded?',
        a: 'No. It is read, rendered and rebuilt in this browser tab on your device. No part of the file is sent to a server.',
      },
    ],
  },
  article: {
    heading: 'Ten scanned pages under 500 KB, and when not to compress',
    paragraphs: [
      'Begin with the arithmetic. This page treats 500 KB as 512,000 bytes. A ten-page document gets 51,200 bytes a page, which is generous: scanned print stays crisp. Twenty pages get 25,600 each, still workable for ordinary print. Forty pages get 12,800 each, and that is where small print falls apart.',
      'Take a signed ten-page rental agreement scanned at the office copier into a 6.4 MB PDF. Choose it here. The page shows 10 pages and checks for selectable text. A copier scan has none, so there is no warning. Press Compress. Each page is rendered at 200 DPI and the search narrows the JPEG quality and resolution, re-measuring the whole file each round. Ten pages take longer than one, so give it a moment. You might see Done: 489.6 KB, 93% smaller. Rendered at 150 DPI.',
      'Then check it the way the reader will. Page through every sheet, and zoom in on signatures, stamps and any handwritten dates, since those are the parts a copier scan blurs first. If something is too soft, remove pages that were not asked for, such as blank backs, and compress again.',
      'Sometimes the right answer is not to compress at all. A contract exported from a word processor, or a statement downloaded from a bank, is made of text and lines, not pictures. It is often well under 500 KB already. Compressing it here turns the text into pictures, which can make it larger and always makes it unsearchable. The page warns you about selectable text before you start and tells you if the result grew. Check the size first.',
      'One more limit. This page uses 1,024 bytes per kilobyte, like Windows and most portals. A portal that uses 1,000 allows 500,000 bytes, so a 505,000 byte file passes here and is refused there. If that happens, compress again with Under 200 KB.',
    ],
  },
};

export default copy;
