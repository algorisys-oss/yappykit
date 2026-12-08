import type { ToolCopy } from '../types';

/** Compress PDF to 100 KB: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Compress PDF to 100 KB: Free, No Upload | YappyKit',
  seoDescription:
    'Shrink a PDF to under 100 KB for a job, exam or scholarship portal. The best quality that fits is found for you, and nothing is uploaded.',
  heroTitle: 'Compress a PDF to 100 KB',
  heroNote:
    'Choose a PDF and press Compress. This page finds the best quality that fits under 100 KB. The document is processed on your device and never uploaded.',
  content: {
    howItWorks: [
      'Job, exam and scholarship portals often cap each upload at 100 KB: a mark sheet, a degree certificate, a two-page experience letter. This page opens with Under 100 KB already chosen, so you name nothing and guess nothing.',
      'Each page is rendered at 200 DPI and saved as a JPEG inside a fresh PDF. A binary search lowers the quality and resolution until it lands on the largest version that still fits under 100 KB. Bigger would break the limit, smaller would throw away sharpness you were allowed to keep.',
      'The search never goes below 80 DPI or a JPEG quality of 0.3, because past that point small print stops being readable. If your document cannot reach 100 KB above that floor, the page says so and shows the smallest readable size.',
    ],
    steps: [
      'Choose the PDF, or drop or paste it onto the page.',
      'Read the warning if one appears: a PDF with selectable text will become a picture of that text.',
      'Leave Under 100 KB selected and press Compress.',
      'Download the result, open it and check every page before you upload it.',
    ],
    tips: [
      'Up to three scanned pages usually fit. More than that, check whether the form wants every page.',
      'If the portal also offers a 200 KB slot for the same document, use it. Twice the budget is a visibly sharper file.',
      'This page counts 1 KB as 1,024 bytes, so Under 100 KB means at most 102,400 bytes. If a portal that counts in thousands rejects the file, use Under 50 KB instead.',
      'The new PDF keeps each page’s physical size, so an A4 certificate still prints as A4.',
    ],
    faqs: [
      {
        q: 'How do I compress a PDF to under 100 KB?',
        a: 'Choose the file here and press Compress with Under 100 KB selected. The page searches for the best quality that fits and offers the file for download, with its size and the resolution used.',
      },
      {
        q: 'My PDF has text I can select. Will that survive?',
        a: 'No. To reach a fixed size, each page is saved as an image, so the text becomes part of the picture. The page warns you about this before you compress. For a scanned document there was no selectable text in the first place.',
      },
      {
        q: 'Is the PDF uploaded anywhere?',
        a: 'No. It is read and rebuilt inside this browser tab on your device. Certificates and mark sheets carry your name, date of birth and roll numbers, which is exactly why nothing here is sent to a server.',
      },
      {
        q: 'The result is blurry. What can I do?',
        a: 'Give each page more of the budget. Remove pages the form does not need, crop wide scanner margins, or use a higher limit if the portal allows one.',
      },
    ],
  },
  article: {
    heading: 'Fitting a two-page mark sheet into 100 KB',
    paragraphs: [
      'Start with the budget. This page treats 100 KB as 102,400 bytes. A two-page mark sheet gets 51,200 bytes a page. Three pages get about 34,100 bytes each. Five pages get about 20,500 each, which is where small grades and roll numbers start to blur.',
      'Suppose you scanned both sides of a mark sheet with your phone and the PDF is 2.6 MB. Choose it here and the page reads it, shows 2 pages, and checks for selectable text. A phone scan has none, so there is no warning. Press Compress. Each page is rendered at 200 DPI, 1654 by 2339 pixels for A4, and the search tries a JPEG quality and resolution, measures the result, and moves halfway towards the limit each time.',
      'When it finishes you see something like Done: 98.7 KB, 96% smaller. Rendered at 140 DPI. That means the largest version under the limit used 140 dots per inch, comfortably sharp for a clerk reading it on a screen. Open the file and zoom in on the smallest text, such as subject codes and the board’s seal, before you upload.',
      'If the same portal asks you to combine a mark sheet and a certificate into one file, merge them first with the Merge PDF tool, then compress the merged file here. Compressing each one to 100 KB and then merging gives you a file near 200 KB, which the portal will refuse.',
      'Know the limits. A typed PDF loses its selectable text, and a short text-only file can even grow, because a picture of a page can take more bytes than the page’s text did. The page tells you when that happens. And portals count kilobytes differently. This page uses 1,024 bytes per kilobyte. A portal that uses 1,000 allows 100,000 bytes, so a 101,500 byte file passes here and fails there. If you hit that, compress again with Under 50 KB.',
    ],
  },
};

export default copy;
