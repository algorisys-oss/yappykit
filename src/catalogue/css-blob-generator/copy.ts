import type { ToolCopy } from '../types';

/** CSS Blob Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'CSS Blob Generator: Organic Shapes as CSS or SVG | YappyKit',
  seoDescription:
    'Make organic blob shapes as a CSS border-radius or as a smooth SVG path. Each blob comes from a seed, so the same seed and settings always give the same shape.',
  heroTitle: 'CSS Blob Generator',
  heroNote:
    'Get an organic blob as one border-radius line of CSS, or as an SVG path. Write down the seed and you can make the same blob again.',
  content: {
    howItWorks: [
      'The CSS blob uses the long form of border-radius, with eight percentages: a horizontal and a vertical radius for each corner. The two radii along each edge always add up to 100 percent. If they added up to more, the browser would shrink every radius to fit and the shape would come out flatter than drawn.',
      'The SVG blob places points evenly round a circle and pulls each one toward the centre by a different amount. A smooth closed curve runs through the points, written as cubic Bezier segments, so there are no corners and no handles to place by hand.',
      'Both come from a seed. The seed is turned into a stream of numbers by a small fixed algorithm, so the same seed, irregularity and number of bumps give the same blob on any computer. New blob picks a fresh random seed.',
    ],
    steps: [
      'Choose CSS border-radius or SVG path.',
      'Press New blob until you like the shape, or type your own seed.',
      'Set how irregular it is, and for SVG, how many bumps it has.',
      'Pick a colour, then press Copy CSS, Download SVG or Copy path only.',
    ],
    tips: [
      'Keep the seed in a comment beside the CSS. The CSS output adds one for you.',
      'An irregularity of 30 to 50 percent gives soft pebble shapes; 80 to 100 percent gives bold, lopsided ones.',
      'Animate between two border-radius values with a CSS transition for a blob that slowly changes shape.',
      'The SVG path suits a mask, a clip path or an icon, where border-radius cannot reach.',
    ],
    faqs: [
      {
        q: 'What is the difference between the CSS and SVG blob?',
        a: 'The CSS blob is a box with eight corner radii, so it is always a rounded four-sided shape. It is one line of CSS and can hold text and images. The SVG blob is a free curve with 3 to 12 bumps, so it can take more shapes, and it works as a file, a mask or a clip path.',
      },
      {
        q: 'Will the same seed give the same blob next week?',
        a: 'Yes. The shape depends only on the seed, the irregularity and, for SVG, the number of bumps. Write those three down and you can make it again.',
      },
      {
        q: 'Can I put an image inside the blob?',
        a: 'Yes. With the CSS blob, put the border-radius on an element with the image as its background, or on an img with object-fit: cover. With the SVG path, use it in a clipPath or as a CSS mask.',
      },
      {
        q: 'Why does my CSS blob look like a circle?',
        a: 'At 0 percent irregularity every radius is 50 percent, which is a circle or an ellipse. Raise the irregularity to pull the radii apart.',
      },
    ],
  },
  article: {
    heading: 'A soft shape behind a profile photo',
    paragraphs: [
      'A landing page often puts a team photo or a product shot on a coloured shape, to break up a layout made of rectangles. A blob does this well, and the CSS version needs no extra markup: it is one border-radius line on the element that already holds the colour.',
      'Start with the CSS output and press New blob a few times. Each press makes a seed of six letters and digits and draws its blob. Say the seed is moss and irregularity is 60 percent. The CSS sets a width and height of 240 pixels, the colour, and a border-radius of 73% 27% 56% 44% / 74% 51% 49% 26%. The slash splits the horizontal radii from the vertical ones. Along each edge the two values add up to 100, which keeps the curve exactly as drawn.',
      'Put the photo on top and give it the same border-radius, or put the radius on the image itself with object-fit: cover, and the photo takes the blob shape. If the design calls for a shape that is not four-sided, switch to SVG path. With 7 bumps and the same seed, the page draws a closed curve with seven soft lobes. Download it as an SVG file, or copy only the path data to use in a clipPath.',
      'The seed is the part to keep. A comment with the seed sits above the CSS, so a teammate who wants the same shape in another size can type moss into the seed box, set the same irregularity and get it back. Changing only the colour keeps the shape, because the colour plays no part in drawing it.',
      'There are limits. A CSS blob is always a rounded box, so it cannot have more than four bulges or any inward dents. The SVG shape is drawn in a 200 by 200 box; scale it with width and height rather than editing the numbers. Neither shape is checked for how text wraps inside it: text in a CSS blob still flows in the rectangle, so keep text short or add padding. And seeds made by this page will give different shapes in other blob tools, which use their own methods.',
    ],
  },
};

export default copy;
