import type { ToolCopy } from '../types';

/** Signature Extractor: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Signature Extractor: Photo of a Signature to PNG | YappyKit',
  seoDescription:
    'Turn a photo or scan of your signature on paper into a transparent PNG: uneven light handled, ink in black or blue, cropped. Nothing is uploaded.',
  heroTitle: 'Signature Extractor',
  heroNote:
    'Sign a sheet of paper, take a photo, and get your signature back as ink on a transparent background, ready to place on a document. Nothing is uploaded.',
  content: {
    howItWorks: [
      'A phone photo of paper is never evenly lit: the side near the window is bright, the side in your hand\'s shadow is grey. So each pixel is compared with the average brightness of the area around it, not with one fixed level. Ink is whatever is clearly darker than its own surroundings.',
      'Paper becomes transparent and ink stays. The edges of each stroke become partly transparent, so the signature looks smooth on a document rather than jagged. You can keep the ink colour from the photo, or make it a clean black or blue.',
      'The result is cropped to the ink with a small margin, so it is ready to drop into a PDF signer or a word processor. The preview is made on this page; the full-size picture is made in a background worker. Nothing leaves your device.',
    ],
    steps: [
      'Sign a plain white sheet with a dark pen, and photograph or scan it.',
      'Choose the photo, or paste it.',
      'Pick what you wrote with, and the ink colour you want, while you watch the preview.',
      'Press Download PNG to save the signature on a transparent background.',
    ],
    tips: [
      'Fill the frame with the signature. The more pixels the ink covers, the smoother the edges.',
      'Take the photo in daylight without flash, and hold the phone flat above the paper so the signature is not skewed.',
      'Choose "Faint pen or pencil" if parts of a light stroke disappear, and "Bold marker, grainy paper" if specks of paper texture show up.',
      'Lined or printed paper will keep its lines, because they are darker than the paper too. Sign on blank paper.',
    ],
    faqs: [
      {
        q: 'Can I use the PNG to sign a PDF?',
        a: 'Yes. Most PDF and document editors can place a picture. A transparent PNG sits on top of the page without a white box around it. You can also place it with PDF Sign on this site.',
      },
      {
        q: 'Is a pasted signature legally binding?',
        a: 'That depends on where you are and what you are signing. Many everyday agreements accept a picture of a signature; some documents need a certified digital signature or a wet signature. Check with whoever asked you to sign.',
      },
      {
        q: 'Why are there dots around my signature?',
        a: 'Dark specks on the paper, dust on a scanner or strong paper grain look like ink. Choose "Bold marker, grainy paper", which needs a mark to be darker before it counts, or sign on smoother paper.',
      },
      {
        q: 'Is my signature uploaded?',
        a: 'No. The picture is read and processed by your browser on your device, and the PNG is saved straight to your downloads.',
      },
    ],
  },
  article: {
    heading: 'Getting a clean signature from a phone photo taken at a desk',
    paragraphs: [
      'Someone needs to sign a lease sent as a PDF. They sign a sheet of printer paper with a blue ballpoint and photograph it with a phone at their desk. The photo is 4000 by 3000 pixels. The desk lamp is on the left, so the paper is almost white on that side and a mid grey on the right, where the phone\'s shadow falls.',
      'A single cut-off would fail on this photo. A level dark enough to keep the faint tail of the signature on the bright side would also keep the grey paper on the shadowed side. So the tool compares each pixel with the average of the square around it, about 375 pixels wide on this photo. A pixel counts as ink when it is at least 15% darker than that average with "Normal pen". On the bright side the paper is near 240 and the ink near 60; on the grey side the paper is near 150 and the ink near 40. Both strokes are far darker than their own surroundings, and both papers are not.',
      'Choose "Blue" as the ink colour. Every ink pixel becomes the same ballpoint blue, so a stroke that looked navy in the lamp light and grey-blue in the shadow comes out even. The soft edge keeps the stroke smooth. "Crop to the signature" trims the 4000 by 3000 photo to the box around the ink plus a small margin, for example 1650 by 520 pixels.',
      'Press Download PNG. The full photo is processed in a background worker and saved as a transparent PNG of the signature alone. In a PDF signer it sits on the signature line with the lease\'s text showing around it, with no white box.',
      'There are limits. Anything on the paper darker than its surroundings is kept, such as printed lines, a crease shadow or a coffee ring, so sign on blank paper. A very light pencil line may break up; choose "Faint pen or pencil". A photo taken at a steep angle stays skewed, because the picture is not straightened. And a picture of a signature is not a certified digital signature.',
    ],
  },
};

export default copy;
