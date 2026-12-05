import type { ToolCopy } from '../types';

/** Social Image Maker: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Social Media Image Maker: Every Platform Size | YappyKit',
  seoDescription:
    'Make images at the exact size for Instagram, LinkedIn, X, YouTube and link previews. Type a title, pick a background, switch platforms, and download.',
  heroTitle: 'Social Media Image Maker',
  heroNote:
    'One headline, any platform. Pick where the picture goes, and it is laid out again at that platform\'s exact size, with its crop and safe areas shown.',
  content: {
    howItWorks: [
      'Each platform wants its own size: 1200 × 630 for a link preview, 1080 × 1350 for an Instagram portrait post, 1500 × 500 for an X header, 2560 × 1440 for a YouTube banner, and more. Pick one and the picture is laid out at exactly that size.',
      'Switching platforms keeps your words, colours, photo and logo. The title is fitted again to the new shape, as large as it can be while still fitting, so the same text works on a thin banner and a tall story.',
      'Where a platform hides or crops part of the picture, the preview marks it, and text is kept clear of areas a platform always cuts. The file is drawn on your device; nothing is uploaded.',
    ],
    steps: [
      'Pick where the picture goes.',
      'Type the title, and a subtitle if you want one.',
      'Pick a look, or a colour, gradient or photo, and add a logo if you have one.',
      'Download the PNG or JPEG, then pick the next platform and download again.',
    ],
    tips: [
      'Make the most demanding shape first, such as a thin banner. A title that fits there fits everywhere.',
      'Where a platform states a file limit, the JPEG is kept under it. The size line above the preview says what the limit is.',
      'Use the same look on every platform so people recognise your posts.',
      'To fit one existing photo to many sizes at once, without text, use the Social Image Resizer.',
    ],
    faqs: [
      {
        q: 'Which sizes are included?',
        a: 'Open Graph link preview 1200 × 630, Instagram square 1080 × 1080, portrait 1080 × 1350 and story 1080 × 1920, LinkedIn banner 1584 × 396 and post 1200 × 627, X header 1500 × 500 and post 1600 × 900, and YouTube banner 2560 × 1440 and thumbnail 1280 × 720.',
      },
      {
        q: 'Do the sizes change?',
        a: 'Sometimes. Platforms change their layouts without notice. The sizes here were checked in December 2026; the ones marked approximate in the preview are the ones most likely to move.',
      },
      {
        q: 'Can I make every size in one go?',
        a: 'This page makes one size at a time, because each shape needs its own look. To fit one photo to many sizes in one ZIP, use the Social Image Resizer.',
      },
      {
        q: 'Is anything uploaded?',
        a: 'No. Your words, photo and logo stay in this browser tab. Every file is drawn on your device and saved straight to your downloads.',
      },
    ],
  },
  article: {
    heading: 'One event, five platforms, one set of words',
    paragraphs: [
      'A meetup group has a talk night on 14 March and wants to announce it everywhere it posts: a link preview for the event page, an Instagram story, a LinkedIn post, an X post and the YouTube banner of the channel where the talks go up afterwards. Each wants a different shape, from a 4 to 1 strip to a 9 to 16 phone screen. Making five designs by hand takes an evening. Making one, laid out five times, takes minutes.',
      'Start with the hardest shape. Pick YouTube banner, type "Talk night, 14 March" as the title and "Three talks, free entry, Leeds" as the subtitle, and choose a look. The text is placed inside the 1546 × 423 strip every device shows. If it fits there, it will fit anywhere. Add the group\'s logo; it sits above the title.',
      'Now pick Open Graph link preview. Nothing else changes, but the title is fitted again to 1200 × 630, and because the frame is taller it comes out larger. Download it, then pick Instagram story. The text moves into the band the app does not cover, between the top and bottom 250 pixels. Download, and do the same for the LinkedIn post and the X post. Each file is named after the title and its size, such as talk-night-14-march-1080x1920.png, so the folder stays tidy.',
      'If one platform needs a different touch, change it just before downloading that one. A story might look better with the text at the bottom, and a banner with it centred. Your words and photo stay as they are while you switch, so you only change what differs.',
      'The limits. The text is one block in one style, and the fonts are the ones your device already has, so letters differ a little between a Mac and Windows. Some guides are approximate, because the platform\'s own buttons move with the screen; they are marked so. The sizes were checked in December 2026 and platforms do change them. And a single layout cannot be perfect for every shape: a long title that fills a square nicely may be small on a thin banner.',
    ],
  },
};

export default copy;
