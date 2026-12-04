import type { ToolCopy } from '../types';

/** Image Splitter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Split an Image into a Grid: Carousel Panorama or 3x3 Tiles | YappyKit',
  seoDescription:
    'Cut one picture into equal tiles: 3 across for a carousel panorama, a 3 by 3 profile grid, or any grid up to 10 by 10. Download a ZIP; nothing is uploaded.',
  heroTitle: 'Image Splitter',
  heroNote:
    'Cut one picture into a grid of tiles, such as 3 across for a swipeable carousel or 3 by 3 for a profile grid, and download them as one ZIP.',
  content: {
    howItWorks: [
      'Your browser cuts the picture along evenly spaced lines and saves each piece as its own file. The cutting happens in a background worker on your device; nothing is uploaded.',
      'When the width does not divide evenly, the spare pixels are shared out. A 64 pixel wide picture cut into 3 gives tiles 21, 22 and 21 pixels wide, so the tiles meet exactly with no gap and no overlap.',
      'The tiles are numbered in reading order, left to right and then top to bottom, and keep the original format. Several tiles download as one ZIP, and each tile has its own link too.',
    ],
    steps: [
      'Choose a picture, or paste one with Ctrl+V.',
      'Pick a grid: 3 across, 2 across, 3 by 3, 2 by 2, 3 down, or your own.',
      'Check the cut lines on the preview and the tile size in the result line.',
      'Press the button and download the ZIP or single tiles.',
    ],
    tips: [
      'For a seamless carousel of square slides, crop the panorama to 3:1 first with Image Crop. For 4:5 slides, crop it to 12:5.',
      'On a profile grid, the newest post appears top left. Post a 3 by 3 grid starting with tile 9 and ending with tile 1.',
      'The tile numbers have leading zeros when there are 10 or more, so the files sort in the right order.',
      'Splitting does not resize. To make each tile exactly 1080 pixels, make the whole picture 3240 pixels wide for 3 across before you split it.',
    ],
    faqs: [
      {
        q: 'How do I make a swipeable panorama on Instagram?',
        a: 'Cut the panorama into 3 across (or more) and post the tiles as one carousel in order 1, 2, 3. Each slide is cropped to the shape of the first one, so crop the whole picture to 3:1 first if you want square slides, or 12:5 for 4:5 slides.',
      },
      {
        q: 'Why are my tiles not all the same width?',
        a: 'The width did not divide evenly by the number of columns. The spare pixels are shared out so the tiles fit together exactly, and the result line shows both sizes. Resize the picture to a multiple of the column count for identical tiles.',
      },
      {
        q: 'Does splitting reduce quality?',
        a: 'No pixels are resized. PNG and WebP tiles are exact copies of their part of the picture. JPEG tiles are saved again at high quality, which changes the pixels very slightly.',
      },
    ],
  },
  article: {
    heading: 'Turning a panorama into a three-slide carousel that lines up',
    paragraphs: [
      'A phone panorama of a mountain range might be 9000 by 2400 pixels. Posted as one picture, it shrinks to a thin strip. Cut into three tiles and posted as a carousel, it fills the screen, and swiping from slide to slide moves along the view as if it were one wide picture. For the illusion to work, the tiles have to meet exactly and each one has to be the shape the app shows.',
      'The meeting part is what this tool takes care of. The edges are placed at whole pixels: for 3 across on a 9000 pixel wide picture, at 0, 3000, 6000 and 9000, so each tile is 3000 by 2400. When the width does not divide evenly, say 9001 pixels, the spare pixel goes to one tile and the result line says so: tiles of 3000 by 2400 or 3001 by 2400. No column of pixels is lost or doubled at a seam.',
      'The shape part needs one step first. An app that shows square slides will crop each 3000 by 2400 tile to 2400 by 2400, cutting 300 pixels from each side and breaking the seams. The fix is to crop the whole panorama to 3:1 before splitting: 7200 by 2400. Then each tile is exactly 2400 by 2400 and nothing is cut. For 4:5 portrait slides the whole picture should be 12:5, which is three 4:5 tiles side by side. Image Crop does that step, and then this tool does the rest.',
      'A 3 by 3 grid works the same way in two directions. A picture of 3000 by 3000 becomes nine tiles of 1000 by 1000, numbered 1 to 9 from the top left. On a profile, the newest post sits at the top left, so the grid is posted backwards: tile 9 first, tile 1 last. The files are named with the number, such as photo-split-1.jpg, so the order is easy to follow, and all nine come in one ZIP.',
      'There are honest limits. Each grid can be up to 10 by 10 tiles, and the picture up to 8000 pixels on a side. The tool cuts straight lines only; it does not add gaps, overlap or resize the tiles. A JPEG is saved again for every tile, which changes the pixels very slightly, while PNG and WebP tiles are exact. The tiles do not carry camera details or location from the original picture.',
    ],
  },
};

export default copy;
