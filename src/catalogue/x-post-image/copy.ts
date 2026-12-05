import type { ToolCopy } from '../types';

/** X Post Image: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'X Post Image Maker: 1600 x 900 Images for X | YappyKit',
  seoDescription:
    'Make an image for an X (Twitter) post at 1600 × 900 pixels, shown whole in the timeline. Type a headline, pick a background or photo, and download it.',
  heroTitle: 'X Post Image Maker',
  heroNote:
    'A 1600 × 900 picture for a post on X, shown whole in the timeline, with a headline that sizes itself to fit. The JPEG is kept under X\'s 5 MB photo limit.',
  content: {
    howItWorks: [
      'X shows a single image in a post at a 16 to 9 shape. A picture made at 1600 × 900 pixels is shown whole, with nothing cropped.',
      'The headline is set as large as fits inside a margin, and wraps onto more lines before it shrinks. Add a subtitle and a logo if you want them.',
      'X accepts photos up to 5 MB (as of 2026). The JPEG button lowers the quality only as far as it needs to so the file fits. The preview and the download come from the same layout, drawn on your device. Nothing is uploaded.',
    ],
    steps: [
      'Type the headline, and a subtitle if you want one.',
      'Pick a look, or a colour, gradient or photo.',
      'Add a logo and choose where the text sits.',
      'Download the PNG or JPEG and attach it to your post.',
    ],
    tips: [
      'Write the headline for a phone. On most phones the picture is shown about 350 pixels wide.',
      'Add alt text to the image when you post it on X. The words in a picture cannot be read by a screen reader.',
      'A chart, a quote or a single number works well as a post image. Keep it to one idea.',
      'A post with a link and no picture shows the linked page\'s own preview image. Make that one with the OG Image Maker.',
    ],
    faqs: [
      {
        q: 'What size should an image for an X post be?',
        a: '1600 × 900 pixels, a 16 to 9 ratio. X shows a single image of that shape whole in the timeline. Other shapes may be cropped in the timeline until someone opens them.',
      },
      {
        q: 'How big can the file be?',
        a: 'X accepts photos up to 5 MB (as of 2026). The JPEG from this page is made to fit under that. A PNG of a flat background is usually far smaller anyway.',
      },
      {
        q: 'Should I use PNG or JPEG?',
        a: 'PNG for flat colours and text, where it keeps every letter sharp. JPEG for a photo background, where it is much smaller and looks the same after X compresses it.',
      },
      {
        q: 'Is my photo uploaded anywhere?',
        a: 'No. The picture is drawn in this browser tab and saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'Sharing one result in one picture on X',
    paragraphs: [
      'A small studio has just finished a performance project and wants to post the result: "Page load: 4.2 s to 1.1 s". As plain text it scrolls past. As a picture with the number large, it stops people. The trick is to make a picture X shows whole, at a size that stays readable on a phone.',
      'X shows a single image at a 16 to 9 shape, and 1600 × 900 is a common size for it. Type "4.2 s to 1.1 s" as the title and "Page load time, after two weeks of work" as the subtitle. The title is short, so it is set very large, about as tall as a quarter of the picture. On a phone the image is roughly 350 pixels wide, and the number is still the first thing anyone sees.',
      'Choose a dark preset for contrast, or the studio\'s colour. Add the studio logo; it sits above the title and is sized to fit. Set the text to Centre for a poster look. If there is a screenshot of the result, use it as the background photo instead, choose "Show the whole photo" so nothing is cut, and let the blurred copy fill the edges.',
      'Download the JPEG if you used a photo, or the PNG for flat colours. When you post it on X, add alt text that says the same thing as the picture, such as "Page load time fell from 4.2 seconds to 1.1 seconds". A screen reader cannot read words inside an image, and the alt text is also what shows if the image fails to load.',
      'The limits. The 5 MB limit and the 16 to 9 shape are X\'s rules as of 2026, and X may change them. X compresses every upload again, so the finest detail is softened. A link posted without a picture shows the linked page\'s own preview image, which is made with the OG Image Maker instead. The text is one block in one style, using fonts every device already has.',
    ],
  },
};

export default copy;
