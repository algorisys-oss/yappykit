import type { ToolCopy } from '../types';

/** JPG to PDF Under 100 KB: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'JPG to PDF Under 100 KB: Free, No Upload | YappyKit',
  seoDescription:
    'Turn photos or scans into one PDF under 100 KB for an application form. The best quality that fits is found for you, and the pictures never leave your device.',
  heroTitle: 'JPG to PDF under 100 KB',
  heroNote:
    'Add your photos or scans, put them in order and press Make the PDF. This page finds the sharpest PDF that fits under the limit. The pictures are processed on your device and never uploaded.',
  content: {
    howItWorks: [
      'A form that asks for "one PDF, under 100 KB" usually gets photos taken on a phone, and each of those is 2 to 5 MB. Putting them in a PDF as they are gives a PDF just as big. This page re-saves each picture as a JPEG inside the PDF, at the quality and resolution that fits the limit.',
      'Each picture gets its own page, A4 by default, turned to match the picture. A picture is first reduced to what its page can show at 200 DPI, which is already sharp in print. Then a binary search lowers the JPEG quality, and the resolution if it has to, until it finds the largest PDF that still fits.',
      'The search stops at 80 DPI and a JPEG quality of 0.3. Below that, small print stops being readable, and a file that fits but cannot be read is still rejected. If the limit is out of reach, the page says so and gives you the smallest readable size instead.',
    ],
    steps: [
      'Add the photos or scans. You can pick several at once, or paste them.',
      'Put them in order with the arrows. Page 1 is at the top.',
      'Choose the limit the form sets. Under 100 KB is selected to start with.',
      'Press Make the PDF, then download it, open it and zoom in on the smallest print before you upload it.',
    ],
    tips: [
      'Crop each photo to the document before you add it. A table top or a hand around the paper costs bytes that the text could have used.',
      'A page per picture means the limit is shared. Under 100 KB is comfortable for one or two pages and tight for five.',
      'This page counts 1 KB as 1,024 bytes, so Under 100 KB means at most 102,400 bytes. A portal that counts in thousands allows 100,000. If yours rejects a file this page says fits, choose the next limit down.',
      'Keep your original photos. The small PDF is for the upload, not for your records.',
    ],
    faqs: [
      {
        q: 'How do I convert JPG to PDF under 100 KB?',
        a: 'Add the pictures here, leave Under 100 KB selected and press Make the PDF. The page searches for the highest quality that fits and gives you the PDF to download. If the pictures cannot fit while staying readable, you are told the smallest readable size.',
      },
      {
        q: 'Can I put several photos in one PDF?',
        a: 'Yes. Each photo becomes one page, in the order shown on the page. Use the arrows to move a page up or down, and the cross to take one out. One PDF here holds up to 30 pictures.',
      },
      {
        q: 'Are my photos uploaded?',
        a: 'No. The pictures are read, resized and put into the PDF inside this browser tab. No request carries them, which you can check on the Network tab of your browser’s developer tools.',
      },
      {
        q: 'Why is my PDF blurrier than the photo?',
        a: 'Because a tight limit leaves few bytes per page. A 100 KB PDF of four pages has 25 KB for each picture. Remove the pages the form does not ask for, or crop away the background, and the same limit gives each page more detail.',
      },
      {
        q: 'Does it work with iPhone photos?',
        a: 'Yes. HEIC photos are read on your device and converted with everything else.',
      },
    ],
  },
  article: {
    heading: 'Why a few phone photos make a big PDF, and how 100 KB is shared',
    paragraphs: [
      'A modern phone takes 12 megapixel photos, about 4,000 by 3,000 pixels, and saves each one as a JPEG of 2 to 5 MB. A PDF made from those photos without changing them, which is what most JPG to PDF tools do, is simply the photos one after another. Two photos make a 6 MB PDF, sixty times over a 100 KB limit.',
      'Most of those pixels are wasted on paper. An A4 page with a half-inch margin leaves about 7.3 by 10.7 inches for the picture. At 200 DPI, which prints sharply, that space needs about 1,450 by 2,140 pixels. So this page first reduces each picture to what its page can actually show. That alone often cuts a photo to a quarter of its pixels with no visible change on the page.',
      'Then the search starts. It saves the whole PDF at the lowest quality it allows, checks it fits, then at the highest, and halves the gap until it finds the best quality that fits. If even the lowest quality is too big, it reduces the resolution and tries again, down to 80 DPI. The finished line tells you the resolution it used, so you know what to expect when you zoom in.',
      'Here is how 100 KB, which this page counts as 102,400 bytes, divides up. One page gets all of it, which is plenty for a sharp certificate. Two pages get about 50 KB each, still readable for printed text. Four pages get about 25 KB each, where small print starts to blur. If your form allows it, upload fewer pages: a cropped single page is the most readable thing you can send under a tight limit.',
      'One honest limit: the pages are pictures, so the text in them is not selectable. That is true of any photographed document, but it means a clerk cannot copy a number out of it. And if a portal counts kilobytes in thousands, its 100 KB is 100,000 bytes, slightly less than the 102,400 this page aims at. If a file is refused, choose Under 50 KB or remove a page and make it again.',
    ],
  },
};

export default copy;
