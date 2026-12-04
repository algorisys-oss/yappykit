import type { ToolCopy } from '../types';

/** Image Combiner: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Combine Images Side by Side or Stacked, in Your Browser | YappyKit',
  seoDescription:
    'Put two or more pictures side by side or one above the other, matched in height or width, with a gap in any colour. Joined on your device; nothing is uploaded.',
  heroTitle: 'Image Combiner',
  heroNote:
    'Join two or more pictures into one: side by side at the same height, or stacked at the same width, with a gap and a gap colour of your choice.',
  content: {
    howItWorks: [
      'Your browser scales each picture to a shared height (side by side) or a shared width (stacked) and draws them in order onto one canvas, with the gap you set between them.',
      'The shared size is the smallest one, so no picture is enlarged. Put a 4000 by 3000 photo beside a 1080 by 1080 one and both become 1080 pixels tall: 1440 and 1080 wide, 2520 pixels in all.',
      'The work happens in a background worker on your device; no file is uploaded. The result is saved in the format of the first picture, and a very large result is scaled down to fit what a browser can draw, with the scale stated.',
    ],
    steps: [
      'Choose two or more pictures. You can add more, remove them, or change the order.',
      'Pick side by side or stacked.',
      'Set a gap in pixels and its colour, and check the preview and the size in the result line.',
      'Press Combine and download the picture.',
    ],
    tips: [
      'For a before and after comparison, put the two photos side by side with a 20 pixel white gap.',
      'Stacked screenshots make one tall picture of a long chat or a web page that did not fit on one screen.',
      'If one picture is much smaller than the rest, it sets the size for all of them. Leave it out, or resize the others first, to keep detail.',
      'The gap colour shows only between the pictures. For a margin around the outside too, run the result through Add Border & Frame.',
    ],
    faqs: [
      {
        q: 'Why did my large photo get smaller?',
        a: 'All pictures are matched to the smallest one, so nothing has to be enlarged and blurred. If a small picture is in the set, the others shrink to its height or width. The result line names the final size before you press the button.',
      },
      {
        q: 'Can I put pictures in a grid, such as 2 by 2?',
        a: 'Not in one step. Combine two pairs side by side, then stack the two results. Each step keeps the pictures matched, so the grid lines up.',
      },
      {
        q: 'Which format is the result?',
        a: 'The format of the first picture in the list, where a browser can write it: JPEG, PNG or WebP. A HEIC photo first in the list gives a JPEG, and a GIF gives a PNG.',
      },
    ],
  },
  article: {
    heading: 'A before and after picture from two different cameras',
    paragraphs: [
      'Say you painted a room and want one picture that shows it before and after. The before photo came from an old phone at 3264 by 2448 pixels. The after photo came from a new phone at 4032 by 3024. Side by side at their own sizes, the after photo would stand taller and the pair would look uneven. Choose both, keep "Side by side (same height)", and they are matched to the shorter one, 2448 pixels tall.',
      'Both photos are 4:3, so both become 3264 by 2448 at that height. With a 40 pixel white gap, the result is 3264 + 40 + 3264, which is 6568 pixels wide and 2448 tall. The result line states that size before you press the button, and the preview shows the gap in its colour. If the order is wrong, press Earlier or Later beside a picture in the list.',
      'Matching to the smallest is a deliberate choice. Enlarging the 2448 pixel photo to 3024 would invent pixels and blur it, while shrinking the larger one loses detail nobody would see at the size the pair is viewed. The same rule applies to stacking, with widths instead of heights. A phone screenshot 1170 pixels wide stacked with one 1080 pixels wide gives a column 1080 pixels wide, with each screenshot kept in its own shape.',
      'Some combinations would be too large for a browser to draw. Ten 6000 by 4000 photos side by side would make a picture 60,000 pixels wide, past the limit a browser can draw in one canvas. In that case the whole layout is scaled down until it fits, and the result line says by how much, for example "scaled to 27%". Nothing is cut off, and the gaps shrink in proportion.',
      'There are honest limits. Up to 20 pictures can be combined at once, each up to 8000 pixels on a side. The layout is one row or one column; for a grid, combine in two steps. The pictures are not cropped, so pictures of different shapes give a row of different widths. The result is saved in the first picture\'s format, and camera details and location are not copied into it.',
    ],
  },
};

export default copy;
