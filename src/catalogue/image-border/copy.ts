import type { ToolCopy } from '../types';

/** Add Border & Frame: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Add a Border to a Photo, or Fit It in a Square Post Uncropped | YappyKit',
  seoDescription:
    'Fit a whole photo into a square or 4:5 post without cropping it, and add a border in any colour. Padding is added in your browser; nothing is uploaded.',
  heroTitle: 'Add Border & Frame',
  heroNote:
    'Fit the whole photo into a square post, a 4:5 portrait or a story, with no cropping, and add a border in any colour you like.',
  content: {
    howItWorks: [
      'Your browser places the photo on a larger canvas of the colour you choose. The photo is never cropped or stretched; only colour is added around it.',
      'A border goes on first, the same width on every side. Thin is 2% of the photo\'s long side, Medium 5% and Thick 10%, or you can type an exact width in pixels.',
      'Then the canvas grows on the short sides until it has the shape you picked. A 4000 by 3000 landscape photo fitted into a square becomes 4000 by 4000, with a 500 pixel band above and below it.',
      'The drawing happens in a background worker on your device. The photo keeps its format: JPEG stays JPEG, PNG stays PNG.',
    ],
    steps: [
      'Choose a photo, or paste one with Ctrl+V.',
      'Pick the shape to fit it into: square, 4:5 portrait, 9:16 story, 16:9, or its own shape.',
      'Pick a border width and a colour, and check the preview.',
      'Press Make the framed picture and download it.',
    ],
    tips: [
      'White or black bands look intentional. A colour picked from the photo itself often looks best of all: type its hex code into the colour box.',
      'For Instagram, a 4:5 portrait post takes up the most room in the feed. A landscape photo fitted into 4:5 gets wide bands, so square may look better.',
      'To also make the post exactly 1080 pixels wide, run the result through Image Resizer.',
      'A border with "Keep its shape" is a classic print-style frame. Medium on a 3:2 photo looks like a mounted print.',
    ],
    faqs: [
      {
        q: 'How do I post a whole landscape photo on Instagram without it being cropped?',
        a: 'Pick "Square post (1:1)" or "Portrait post (4:5)" here. The photo is placed in the middle and bands of colour fill the rest, so the app has nothing to crop. Upload the result as it is.',
      },
      {
        q: 'Does adding a border lower the photo\'s quality?',
        a: 'The photo itself is not resized, so every pixel is kept. A JPEG is saved again at high quality, which changes the pixels very slightly; a PNG is copied without loss.',
      },
      {
        q: 'Can the border be transparent?',
        a: 'Yes. Type transparent, or a colour with transparency such as #00000080, into the colour box. JPEG cannot store transparency, so a JPEG photo then comes back as a PNG, and the result line says so.',
      },
    ],
  },
  article: {
    heading: 'Fitting a wide beach photo into a square post, without losing the edges',
    paragraphs: [
      'Instagram and similar apps show posts in a few fixed shapes: square, 4:5 portrait and, for stories, 9:16. A photo of a different shape is cropped to fit, and a landscape shot of a long beach loses its two ends. The fix is the opposite of cropping: make the photo the right shape by adding space around it. That is all this tool does, and it states the exact result before you press the button.',
      'Take a phone photo of 4000 by 3000 pixels. Fitting it into a square post needs a canvas 4000 by 4000, so 1000 pixels of colour are added, 500 above the photo and 500 below. The result line says exactly that: 4000 by 4000, bands at the top and bottom, nothing cropped. Fitting the same photo into 4:5 needs 4000 by 5000, with 1000 pixel bands above and below. That fills more of the feed, but the bands are now two fifths of the post, which is why square often looks better for a wide photo.',
      'A border is the second choice and goes on before the padding. Thin on that photo is 2% of the 4000 pixel long side, which is 80 pixels on every side. The bordered photo is 4160 by 3160, and fitting that into a square gives 4160 by 4160. Because the border goes on first, it stays even all round, and the bands above and below just make it look deeper there. Medium is 200 pixels and Thick is 400, or you can type any width in pixels.',
      'The colour can be anything a web page understands: white, black, a hex code such as #1d3557, or transparent. White and black look like a mount or a gallery wall. A colour taken from the photo, such as the sand or the sky, makes the bands look like part of the picture. If the colour has any transparency, a JPEG photo comes back as a PNG, because JPEG cannot store see-through pixels, and the page tells you before the download.',
      'There are honest limits. The tool adds colour only; there is no blurred background or pattern fill. It does not resize, so a 4000 pixel photo gives a 4000 pixel post, and an app may shrink it again on upload; use Image Resizer for an exact 1080 pixel width. Ratios are kept to the nearest whole pixel, which can make a side one pixel off the exact ratio. Photos over 8000 pixels on a side are refused, and camera details and location are not copied into the new file.',
    ],
  },
};

export default copy;
