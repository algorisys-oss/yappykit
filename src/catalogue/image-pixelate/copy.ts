import type { ToolCopy } from '../types';

/** Pixelate Image: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Pixelate Image Online: Retro 8-Bit Block Effect | YappyKit',
  seoDescription:
    'Turn a photo into square blocks of colour, from light to a chunky retro 8-bit look. Runs in your browser, nothing is uploaded, and the format is kept.',
  heroTitle: 'Pixelate an Image',
  heroNote:
    'Turn a picture into big square blocks for a retro game look or an abstract print. The image is changed in this browser tab and never uploaded.',
  content: {
    howItWorks: [
      'The picture is cut into square blocks from the top-left corner, and every pixel in a block takes the block\'s average colour.',
      'The block size is a share of the long side, so the preview has as many blocks across as the full-size download.',
      'Transparent pixels add no colour to the average, so a logo on a transparent background keeps clean colours at its edges.',
    ],
    steps: [
      'Choose an image, drop it on the file box, or paste one with Ctrl+V.',
      'Pick Light, Retro 8-bit look or Heavy. Open Fine-tune to set the block size yourself.',
      'Press Show original to compare, then press Download.',
    ],
    tips: [
      'For a truer 8-bit look, cut the colours down too: run the result through Posterize Image.',
      'Crop to the subject first with Image Crop. Fewer blocks are wasted on the background.',
      'To hide a face, a name or a number, use Redact a document or photo, not pixelation.',
    ],
    faqs: [
      {
        q: 'Is pixelating a safe way to hide text or a face?',
        a: 'No. Each block keeps the average colour of what was under it. Short text and anything from a small list of candidates can be matched back by pixelating guesses the same way and comparing. A free tool called Depix, published in 2020, recovers pixelated text from screenshots this way. To hide something for good, cover it with a solid box in Redact a document or photo, or in Redact an Image.',
      },
      {
        q: 'How big are the blocks?',
        a: 'Retro 8-bit look makes each block 3% of the long side: 36 pixels on a 1,200 pixel wide photo, so about 34 blocks across. Light is 1.5% and Heavy is 6%.',
      },
      {
        q: 'Is my image uploaded?',
        a: 'No. It is pixelated inside this browser tab and saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'How pixelation works, and why it is not redaction',
    paragraphs: [
      'Pixelation throws detail away in a very visible way. The picture is cut into a grid of squares, and each square is filled with the average colour of the pixels inside it. A block that covers half blue sky and half white cloud becomes a pale blue. Faces, leaves and letters vanish into a mosaic, while the overall layout of colour stays, which is why a pixelated photo is still recognisable from across a room.',
      'The block size is a share of the picture\'s long side. Retro 8-bit look uses 3%. On a photo 1,200 pixels wide that is a block of 36 pixels, so about 34 blocks across, with a narrower last column where the width does not divide evenly. On the 800 pixel preview the same 3% is 24 pixels, so the preview has the same number of blocks as the download. Light, at 1.5%, keeps faces readable as faces; Heavy, at 6%, leaves around 17 blocks across.',
      'The average is weighted by transparency. A fully transparent pixel adds nothing to its block\'s colour, and the block\'s transparency is the average of its pixels. Without that, the hidden colour of transparent pixels, usually black, would darken every block along the edge of a logo.',
      'Pixelation is not safe redaction, and it is worth being exact about why. Every block keeps the average of what was under it. If the hidden thing is short or comes from a known list, such as a 4 digit PIN, a name from a staff list, or a word in a known font, someone can pixelate every candidate the same way and see which one gives the same blocks. Depix, a free tool from 2020, recovers pixelated text in screenshots like this, and researchers have identified pixelated faces with trained models. To hide information, cover it with a solid box using Redact a document or photo, or Redact an Image, which burn the box into the pixels.',
      'Other limits: the grid always starts at the top-left corner, and blocks are square. This tool does not reduce the number of colours, so a real 8-bit palette needs Posterize Image as well. The download keeps JPEG, PNG and WebP, other formats come out as PNG, and a JPEG may show faint blurring at block edges from compression. The largest image it takes is 24 megapixels.',
    ],
  },
};

export default copy;
