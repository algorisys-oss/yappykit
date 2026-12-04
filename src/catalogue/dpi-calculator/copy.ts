import type { ToolCopy } from '../types';

/** DPI & Print Size calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'DPI Calculator: Print Size, Pixels Needed and Print DPI | YappyKit',
  seoDescription:
    'Find the DPI a photo will get at a print size such as 8 x 10 or A4, how big an image prints at 300 dpi, and how many pixels a print needs. Inches, cm or mm.',
  heroTitle: 'DPI and Print Size Calculator',
  heroNote:
    'Say the print you want, such as an 8 x 10 from a 6000 x 4000 photo. The page gives the dpi it gets and whether that is sharp enough.',
  content: {
    howItWorks: [
      'Print dpi is pixels divided by inches. A 6000 pixel wide photo printed 20 inches wide gets 300 dots per inch. The page does this sum in each direction.',
      'The picture is laid on the paper the way round that fits, so a landscape photo on 8 x 10 paper goes on 10 x 8. If the shapes differ, the picture is scaled to fill the paper and the overhang is trimmed, so the lower of the two dpi values is the one you get.',
      'It also works the other way: the largest print at a dpi, and the pixels a print size needs. All of it runs in your browser.',
    ],
    steps: [
      'Choose what to work out: the dpi of a print, how big you can print, or the pixels you need.',
      'Type the image size in pixels, such as 6000 x 4000, and the print size, such as 8 x 10, 20 x 30 cm or A4.',
      'Where it asks for dots per inch, type the dpi you want, such as 300.',
      'Read the answer and what that dpi is good for.',
    ],
    tips: [
      'Print sizes are in inches unless you add cm or mm. Paper names work too: A4, A3, A5, letter, legal and tabloid.',
      'The dpi stored in a JPEG does not change its pixels. Changing it from 72 to 300 only changes the size some programs suggest for printing.',
      'Print shops often ask for a few millimetres of bleed around the edge. Add it to the print size before you work out the pixels.',
    ],
    faqs: [
      {
        q: 'How many pixels do I need for a 300 dpi print?',
        a: 'Multiply each side in inches by 300. A 4 x 6 print needs 1200 × 1800 pixels. An A4 page, 210 × 297 mm, needs 2480 × 3508 pixels. Choose Pixels I need and type the size to get any other.',
      },
      {
        q: 'Is 300 dpi always needed?',
        a: 'No. 300 dpi is the usual target for photos held in the hand. A poster seen from a step back looks fine at 150 dpi, and a banner across a room at 100 dpi. The page names what each dpi is suited for.',
      },
      {
        q: 'What is the difference between dpi and ppi?',
        a: 'Strictly, ppi is pixels per inch in the image, and dpi is ink dots per inch from the printer. A printer laying down 1200 or 4800 dots per inch is describing its own mechanism. When a print shop asks for 300 dpi, it means 300 image pixels per inch, which is what this page works out.',
      },
      {
        q: 'Why does the page say part of my picture is trimmed?',
        a: 'Because the picture and the paper are different shapes. A 3:2 photo is 1.5 times as wide as it is tall, while 10 x 8 paper is 1.25 times. To fill the paper, the print shop scales the photo up until the short side fits and trims the extra width.',
      },
    ],
  },
  article: {
    heading: 'Will this photo print sharply at 8 x 10?',
    paragraphs: [
      'A camera produces a photo of 6000 × 4000 pixels, and you want an 8 x 10 inch print. The photo is landscape, so the paper is turned to 10 x 8. Across, 6000 pixels over 10 inches is 600 pixels per inch. Down, 4000 pixels over 8 inches is 500. The photo is a different shape from the paper, so it is scaled until the 4000 pixel side fills the 8 inches, at 500 dpi. At that scale the width needs only 5000 pixels, and the other 1000 are trimmed, 500 from each side.',
      'So the print gets 500 dpi, well above the 300 that sharp photo prints need. It also loses a sixth of the width, which matters more than the dpi here. If the left edge of the photo has a person in it, crop the picture yourself to 5:4 before sending it, so you choose what goes. The page names which side is trimmed for this reason.',
      'Now a phone photo of 4032 × 3024 pixels. Choose How big can I print and type 300 dpi, and the answer is 13.44 × 10.08 inches, or 34.1 × 25.6 cm. That is the largest sharp print for close viewing. At 150 dpi the same photo makes a 26.88 × 20.16 inch poster, which looks fine on a wall seen from a step back. Printing larger than that does not fail; each pixel just covers more paper, and close up the picture looks soft.',
      'The third question comes from designers: how many pixels does a print need? A flyer on A4 at 300 dpi needs 2480 × 3508 pixels. A 4 x 6 postcard needs 1200 × 1800. Start the artwork at that size and it will print sharply. If a print shop asks for 3 mm of bleed, A4 with bleed is 216 × 303 mm, which needs 2551 × 3579 pixels.',
      'The calculator has limits. It assumes the picture is scaled to fill the paper, as most print shops do, and does not cover printing with white borders. The quality bands are a guide for typical viewing distances, not a guarantee; a good photo can look fine at lower dpi and a blurry one will not be rescued by more pixels. Upscaling a small image raises its pixel count without adding detail. And it does not read files: for megapixels and aspect ratio of a resolution, use the Resolution Calculator.',
    ],
  },
};

export default copy;
