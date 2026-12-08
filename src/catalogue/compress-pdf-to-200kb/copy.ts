import type { ToolCopy } from '../types';

/** Compress PDF to 200 KB: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Compress PDF to 200 KB: Free, No Upload | YappyKit',
  seoDescription:
    'Reduce a PDF to under 200 KB for a visa, bank or government portal. The best quality that fits is found for you, and the file stays on your device.',
  heroTitle: 'Compress a PDF to 200 KB',
  heroNote:
    'Choose a PDF and press Compress. This page finds the best quality that fits under 200 KB. The document is processed on your device and never uploaded.',
  content: {
    howItWorks: [
      'Two hundred kilobytes is the limit you meet most often: visa supporting documents, KYC uploads, admission forms, insurance claims. This page opens with Under 200 KB already chosen.',
      'Every page is rendered at 200 DPI and saved as a JPEG inside a new PDF. A binary search lowers the JPEG quality and the resolution until it finds the largest file that still fits, so the result is as sharp as the limit allows rather than as small as possible.',
      'The search stops at 80 DPI and a JPEG quality of 0.3, where small print would stop being readable. If 200 KB is out of reach above that floor, the page tells you the smallest readable size instead of handing you a file nobody can read.',
    ],
    steps: [
      'Choose the PDF, or drop or paste it onto the page.',
      'If a warning about selectable text appears, read it: the text will become part of a picture.',
      'Leave Under 200 KB selected and press Compress.',
      'Download the result, open it and check each page before you upload it.',
    ],
    tips: [
      'Around five scanned pages fit well. A 20-page bundle will need splitting or a higher limit.',
      'Merge first, then compress. Compressing separate files to 200 KB each and merging them gives a file far over the limit.',
      'This page counts 1 KB as 1,024 bytes, so Under 200 KB means at most 204,800 bytes. If a portal that counts in thousands rejects the file, compress again with Under 100 KB.',
      'Photos of documents taken in daylight compress better than ones in dim light, because sensor noise costs bytes.',
    ],
    faqs: [
      {
        q: 'How do I reduce a PDF to under 200 KB?',
        a: 'Choose the file here and press Compress with Under 200 KB selected. The page finds the best quality that fits under the limit and offers the file for download, with its new size and the resolution it used.',
      },
      {
        q: 'How many pages can fit in 200 KB?',
        a: 'Divide 204,800 bytes by the page count. Five pages get about 41 KB each, which keeps ordinary print readable. Ten pages get about 20 KB each, which is tight for small text. The page tells you if the limit cannot be met.',
      },
      {
        q: 'Is it safe for a passport or bank statement?',
        a: 'The file is read and rebuilt inside this browser tab on your device and is never uploaded. The new PDF also carries none of the original’s metadata, such as the scanning app’s name.',
      },
      {
        q: 'Why is my compressed PDF larger than before?',
        a: 'A short PDF of plain typed text is already very small. Saving its pages as pictures can take more bytes. The page tells you when that happens, and your original is the better file to upload.',
      },
    ],
  },
  article: {
    heading: 'A five-page visa bundle under 200 KB',
    paragraphs: [
      'Visa and KYC portals often ask for one PDF per document type, each under 200 KB. Say the document is proof of funds: a three-page bank letter plus a two-page fixed deposit receipt, scanned on a phone into two PDFs of 1.8 MB and 1.1 MB.',
      'First, combine them. Open the Merge PDF tool, add both files in the order the portal expects, and save one five-page PDF. Then choose that file here. The page shows its name, its size and 5 pages, and checks for selectable text. A phone scan has none, so no warning appears.',
      'Now the budget. This page treats 200 KB as 204,800 bytes, so each of the five pages gets about 41,000 bytes. Press Compress. Every page is rendered at 200 DPI, 1654 by 2339 pixels for an A4 sheet, and the search narrows the JPEG quality and resolution until the whole file sits just under the limit. You might see Done: 197.2 KB, 93% smaller. Rendered at 130 DPI. Open it and zoom in on the account number and the bank’s stamp, because those are what a visa officer checks.',
      'If the result is too soft, give each page more room. Drop pages the checklist does not ask for, such as a terms page. Crop wide margins. Retake dim photos in daylight, because the grain from a dark photo costs bytes the text could use.',
      'The limits are worth knowing. A typed PDF, such as a statement downloaded from online banking, loses its selectable text here, and the page warns you before you compress. That kind of file is often under 200 KB already, so check its size first. And kilobytes are counted two ways. This page uses 1,024 bytes per kilobyte. A portal using 1,000 allows 200,000 bytes, so a 203,000 byte file passes here and is refused there. If that happens, run it again with Under 100 KB.',
    ],
  },
};

export default copy;
