import type { ToolCopy } from '../types';

/** Instagram Post Image: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Instagram Post Maker: 1080 x 1080 and 1080 x 1350 | YappyKit',
  seoDescription:
    'Make an Instagram post image at 1080 × 1080 square or 1080 × 1350 portrait. Add a title, colour or photo, see the grid crop, and download. Nothing uploaded.',
  heroTitle: 'Instagram Post Image Maker',
  heroNote:
    'A square 1080 × 1080 or portrait 1080 × 1350 post with your words on it, sized to fit, with the profile grid crop shown on the preview.',
  content: {
    howItWorks: [
      'Instagram shows feed posts 1080 pixels wide. A square post is 1080 × 1080. A portrait post is 1080 × 1350, a ratio of 4 to 5, the tallest a feed post can be, so it takes up more of the screen as people scroll.',
      'Your profile grid does not show the whole post. As of 2026 the grid shows each post as a 3 to 4 rectangle, so the sides of a square post and a thin strip of a portrait post are hidden there. The preview marks what the grid keeps.',
      'The title is set as large as fits and wraps before it shrinks. The preview and the download come from the same layout, and the file is drawn on your device. Nothing is uploaded.',
    ],
    steps: [
      'Choose Square or Portrait.',
      'Type the title, and a subtitle if you want one.',
      'Pick a look, or a colour, gradient or photo of your own.',
      'Download the PNG or the JPEG and post it from your phone or computer.',
    ],
    tips: [
      'Portrait posts take more of the screen in the feed. Use them when the picture is the point of the post.',
      'Keep text away from the left and right edges of a square post, or it is cut in the profile grid.',
      'For a carousel, make every slide the same size. Instagram crops all slides to the shape of the first one.',
      'Big, short text reads best on a phone. Aim for a title of eight words or fewer.',
    ],
    faqs: [
      {
        q: 'What size is an Instagram post?',
        a: '1080 × 1080 pixels for a square post and 1080 × 1350 for a portrait post. Instagram also accepts landscape posts down to 1.91 to 1, but they show smaller in the feed.',
      },
      {
        q: 'Why is my post cut off on my profile?',
        a: 'The profile grid shows each post as a 3 to 4 rectangle (as of 2026). A square post loses some of its left and right edges there. The dashed lines in the preview show what stays.',
      },
      {
        q: 'Does Instagram reduce the quality?',
        a: 'Instagram compresses every upload again. Starting from exactly 1080 pixels wide avoids a resize on top of that, which keeps text sharper.',
      },
      {
        q: 'Is my photo uploaded anywhere?',
        a: 'No. The picture is drawn in this browser tab and saved to your device. Nothing reaches a server until you post it yourself.',
      },
    ],
  },
  article: {
    heading: 'A quote card for a bakery\'s weekend post, in square and portrait',
    paragraphs: [
      'A small bakery wants to post "Sourdough is back this Saturday" with a photo of the loaves. The owner has one phone photo, 4032 × 3024 pixels, and five minutes. The question is which shape to use, and how to keep the words readable on top of a busy photo of bread.',
      'Portrait is the better choice for the feed. At 1080 × 1350 it fills more of a phone screen than a square, so it gets more attention as people scroll. Choose Portrait, type the title, then choose Photo and pick the picture. The photo fills the frame, and the parts that do not fit are cropped. Drag it in the preview until the loaves sit in the lower half, below the words.',
      'White text on bread is hard to read, so raise "Darken the photo" to about 40 percent. The photo goes a little darker and the title stands out. Set the text to Top and the alignment to Centre. Add "Opens 8 am, while it lasts" as the subtitle. The title is fitted to the width first, so the four words "Sourdough is back this Saturday" wrap onto two big lines rather than one small one.',
      'Now check the dashed lines. As of 2026 the profile grid shows posts as 3 to 4 rectangles, so a thin strip at each side of a portrait post is hidden there. The title is well inside, so nothing is lost. Download the JPEG, which is much smaller than a PNG for a photo, and post it. If the bakery wants a square version for another app, switch to Square: the same text and photo are laid out again for 1080 × 1080.',
      'Some limits to know. The text is one block with one style; there is no second text box or sticker. Fonts are the ones every device already has, so the letters may look slightly different on Windows and on a Mac. Instagram compresses every upload again, so very fine detail is softened whatever you start with. And Instagram changes its grid and crop rules from time to time. The sizes here were checked in December 2026.',
    ],
  },
};

export default copy;
