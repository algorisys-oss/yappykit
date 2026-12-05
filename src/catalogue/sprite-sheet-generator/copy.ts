import type { ToolCopy } from '../types';

/** Sprite Sheet Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Sprite Sheet Generator: Pack Images, Get CSS or JSON | YappyKit',
  seoDescription:
    'Pack many images into one sprite sheet PNG, in a grid or tightly, with padding. Copy the CSS classes or a JSON frame map for game engines. No upload.',
  heroTitle: 'Sprite Sheet Generator',
  heroNote:
    'Add your images, choose a grid or tight packing, and download one sheet with the CSS or JSON that finds each picture again. Everything happens on this device.',
  content: {
    howItWorks: [
      'Grid gives every picture a cell the size of the largest one, in a near-square grid unless you choose the column count. Animation frames suit a grid, since an engine can step through equal cells.',
      'Tight packs pictures in rows, tallest first, aiming for a square sheet. Icons of mixed sizes suit it, because a grid would leave most cells half empty.',
      'Padding goes between pictures and around the edge. Without it, a sprite drawn scaled or filtered can pick up a sliver of its neighbour.',
      'The CSS has a base .sprite class that loads the sheet, and one class per picture with its width, height and background-position. The JSON is a frame map in the hash format that Phaser and PixiJS load. The sheet itself is painted in a background worker.',
    ],
    steps: [
      'Choose your images, all at once or a few at a time. You can also drop or paste them.',
      'Choose Grid or Tight, the columns for a grid, and the padding.',
      'Check the preview and the sheet size.',
      'Download sprite-sheet.png, then copy or download the CSS or the JSON.',
    ],
    tips: [
      'Name the files before you add them. Each class comes from a file name, so play-button.png becomes .sprite-play-button.',
      'Keep 1 or 2 pixels of padding for sprites that are scaled or shown on high-density screens.',
      'For retina displays, make the pictures at twice the size and set background-size on .sprite to half the sheet size.',
      'Use the Remove links to take out a picture without starting over.',
    ],
    faqs: [
      {
        q: 'Are my images uploaded?',
        a: 'No. They are decoded, packed and painted in this tab. The sheet, the CSS and the JSON are all made here.',
      },
      {
        q: 'How do I use the CSS?',
        a: 'Put sprite-sheet.png next to the stylesheet, paste the CSS, and give an element both classes, for example <span class="sprite sprite-play-button"></span>. The element takes the picture’s size and shows only its part of the sheet.',
      },
      {
        q: 'Which game engines read the JSON?',
        a: 'It is the JSON hash format first written by TexturePacker. Phaser and PixiJS load it as a texture atlas, keyed by the same names as the CSS classes.',
      },
      {
        q: 'Are there limits?',
        a: 'Up to 500 pictures, and a sheet up to 8,192 pixels on a side and 40 million pixels in total. The page tells you before you hit either.',
      },
    ],
  },
  article: {
    heading: 'Twelve icons, one request',
    paragraphs: [
      'Say a toolbar uses twelve small icons, each a separate PNG between 16 and 32 pixels. That is twelve image files for the browser to fetch. Packed into one sheet, it is one file, and each icon is a CSS class that shows its own part of that file. Choose all twelve files here at once. The list on the left shows each class name, such as .sprite-bold or .sprite-italic, with the picture’s size beside it.',
      'Because the icons differ in size, choose Tight. The preview shows them in rows, tallest first, and the status line above it gives the number of images and the sheet size in pixels. Leave the padding at 2 pixels. Press Download sprite-sheet.png and save it next to your stylesheet.',
      'The CSS box holds the rules. The base .sprite class sets display: inline-block, the sheet as the background image, and no-repeat. Each icon class sets its width, height and a negative background-position that slides the sheet so only that icon shows. Use <span class="sprite sprite-bold"></span> in the HTML. With two copies of the same file, the second becomes sprite-name-2, so no class is lost.',
      'For a game, switch to Grid and choose JSON. Animation frames of one character are usually the same size, so a grid keeps them in order, left to right and top to bottom. The JSON lists each frame’s position and size under its name, with the sheet’s size in meta, which is what Phaser and PixiJS read to cut the frames out again.',
      'The tool has limits. It does not trim transparent edges or rotate pictures to save space, so the sheet can be larger than a dedicated packer would make. It writes PNG only. It holds up to 500 pictures and a sheet up to 8,192 pixels a side. Class names come from file names with anything other than letters, digits, dashes and underscores replaced, so rename files first if you want particular names.',
    ],
  },
};

export default copy;
