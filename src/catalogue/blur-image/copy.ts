import type { ToolCopy } from '../types';

/** Blur Image: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Blur Image Online: Soften a Photo in Your Browser | YappyKit',
  seoDescription:
    'Blur a whole image in your browser with a smooth Gaussian blur, from a soft touch to a heavy frosted look. Nothing is uploaded, and the format is kept.',
  heroTitle: 'Blur an Image',
  heroNote:
    'Soften a whole photo, for a calm background behind text or a frosted look. The image is blurred in this browser tab and never uploaded.',
  content: {
    howItWorks: [
      'This is a Gaussian blur: each pixel becomes a weighted average of its neighbours, with the nearest counting most. It is the same blur photo editors call Gaussian.',
      'The strength is a share of the image\'s long side, so the preview, which is a small copy, looks the same as the full-size download. Wide blurs use three quick box passes, which add up to the same Gaussian shape.',
      'Transparent areas do not leak dark edges into the picture, and transparency itself is kept as it was.',
    ],
    steps: [
      'Choose an image, drop it on the file box, or paste one with Ctrl+V.',
      'Pick Soft, Frosted or Heavy. Open Fine-tune to set the radius yourself.',
      'Press Show original to compare, then press Download.',
    ],
    tips: [
      'Frosted is a good background for a title slide or a phone wallpaper with text on top.',
      'To blur only one part of a picture, such as the background behind a person, you need an editor with selections. This tool blurs the whole image.',
      'To hide a face, a name or a number, use solid boxes in Redact a document or photo, not blur.',
    ],
    faqs: [
      {
        q: 'Is blurring a safe way to hide text or a face?',
        a: 'No. A light blur can sometimes be partly reversed, and short text, such as a card number or a name from a known list, can often be guessed back by blurring guesses the same way and comparing. To hide something for good, cover it with a solid box using Redact a document or photo.',
      },
      {
        q: 'Why is the strength a percentage and not pixels?',
        a: 'Because the preview is a smaller copy of your image. A 10 pixel blur on an 800 pixel preview looks five times stronger than the same blur on a 4,000 pixel photo. A share of the long side looks the same at every size.',
      },
      {
        q: 'Is my image uploaded?',
        a: 'No. It is blurred inside this browser tab and saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'How a Gaussian blur works, and why it is not redaction',
    paragraphs: [
      'A blur replaces each pixel with an average of the pixels around it. The simplest average, a box blur, weights every neighbour equally and leaves blocky, square traces around small bright spots. A Gaussian blur weights neighbours by a bell curve instead: the pixel itself counts most, near neighbours a lot, and far ones hardly at all. With a radius, or sigma, of 1 pixel, a single white pixel on black spreads into 102 in the middle, 62 on each side, then 14, then 1. The spread is smooth and round, which is why it looks natural.',
      'The radius here is a share of the long side of the picture. Frosted, at 1%, means a sigma of 40 pixels on a 4,000 pixel photo and 8 pixels on the 800 pixel preview. Both look the same to the eye, which is the point: what you choose in the preview is what you get in the download. A wide Gaussian would be slow to compute directly, so large radii use three box blurs in a row, a standard method whose result is very close to a true Gaussian and takes the same time at any radius.',
      'Blur has good uses. A softened photo behind a title keeps the mood and colour of the picture while the text stays readable. A heavy blur turns any photo into a smooth wallpaper. A soft blur can hide skin texture or sensor noise in a small image.',
      'Blur is not a safe way to hide information, and it is worth being clear about why. Blurring mixes pixels but keeps most of what they held. Researchers have recovered blurred text and identified blurred faces, and short text is the easiest case: if a blurred box holds a 4 digit PIN, someone can blur all 10,000 possible PINs the same way and see which one matches. Deblurring software can also undo part of a light blur. To hide a name, a face or a number, cover it with a solid box. Redact a document or photo on this site does that and burns the box into the pixels.',
      'Other limits: this tool blurs the whole image evenly and cannot pick out a background. The download keeps the original format, and a JPEG is compressed again at high quality. HEIC and other formats a browser cannot write come out as PNG. The largest image it takes is 24 megapixels, or 10,000 pixels on a side.',
    ],
  },
};

export default copy;
