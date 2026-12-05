import type { ToolCopy } from '../types';

/** LinkedIn Post Image: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'LinkedIn Post Image Maker: 1200 x 627 | YappyKit',
  seoDescription:
    'Make a LinkedIn post or link image at 1200 × 627 pixels. Type a headline, pick colours or a photo, add your logo, and download a PNG or JPEG. No upload.',
  heroTitle: 'LinkedIn Post Image Maker',
  heroNote:
    'A 1200 × 627 image for a LinkedIn post or shared link, with a headline that sizes itself to fit and an optional logo.',
  content: {
    howItWorks: [
      'LinkedIn shows a shared link or a landscape post image at 1200 × 627 pixels, close to the 1.91 to 1 shape of an Open Graph image. A picture made at that size is shown whole, with no crop.',
      'The headline is set as large as fits inside a margin, and wraps onto more lines before it shrinks. A logo, if you add one, sits above it.',
      'The preview and the download come from the same layout. The file is drawn on your device in a background worker. Nothing is uploaded.',
    ],
    steps: [
      'Type the headline, and a subtitle if you want one.',
      'Pick a look, or set a colour, gradient or photo.',
      'Add your logo and choose where the text sits.',
      'Download the PNG or JPEG and attach it to your post.',
    ],
    tips: [
      'A number in the headline catches the eye in a feed: "3 hires in 30 days" beats "Our hiring update".',
      'Many people read LinkedIn on a phone, where this image is about 350 pixels wide. Check the preview at that size before you post.',
      'For a link post, put this image in your page\'s og:image tag and LinkedIn will show it whenever anyone shares the link.',
      'Use the same look for every post in a series, so people recognise them.',
    ],
    faqs: [
      {
        q: 'What size is a LinkedIn post image?',
        a: '1200 × 627 pixels for a landscape image or link preview. LinkedIn also shows square 1200 × 1200 and portrait images in the feed; the Instagram post page here makes square and portrait pictures.',
      },
      {
        q: 'How is this different from an OG image?',
        a: 'Almost not at all. 1200 × 627 and 1200 × 630 differ by three rows of pixels. Either works as a link preview on LinkedIn.',
      },
      {
        q: 'Why does LinkedIn show an old image for my link?',
        a: 'LinkedIn keeps a copy of each link\'s preview. Paste the address into LinkedIn\'s Post Inspector to make it fetch the page again.',
      },
      {
        q: 'Is anything uploaded?',
        a: 'No. Your text, photo and logo stay in this browser tab, and the file is saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'A hiring post image that reads at phone size',
    paragraphs: [
      'A team lead is hiring two backend engineers and wants the post to stand out from plain text updates. A picture with the headline on it gets more attention in a feed, but only if it can be read at the size the feed shows it. On a phone, LinkedIn shows a 1200 × 627 image roughly 350 pixels wide, under a third of its real width.',
      'Type "We are hiring: 2 backend engineers" as the title and "Remote, Europe time zones" as the subtitle. The title is sized to fill the frame, so at 1200 pixels wide the letters are well over 80 pixels tall. At phone size that still leaves letters about 25 pixels tall, which is easy to read. If you added a long sentence instead, the text would shrink to fit and become hard to read on a phone. Shorter words are the real fix.',
      'Pick a preset or the company colour, and add the company logo. The logo sits above the title and is sized to the space, so a wide logo does not crowd the text. Choose Left alignment for a calm, document-like look, or Centre for a poster look. The preview updates as you type, and it is the same layout that goes into the file.',
      'Download the PNG and attach it to the post. Flat colours and text make a small PNG with perfectly sharp letters. If you used a photo, the JPEG is usually much smaller and looks the same after LinkedIn compresses it. For a job page that people will share as a link, put the same image in the page\'s og:image tag, so every share shows it.',
      'Limits. LinkedIn compresses images, so very thin text and fine detail are softened whatever you start with. The text is one block in one style, and the fonts are those your device already has. You cannot place several text boxes or shapes freely; for that, a full design tool is the better choice. LinkedIn also changes how it shows images in the feed from time to time. The size here was checked in December 2026.',
    ],
  },
};

export default copy;
