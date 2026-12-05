import type { ToolCopy } from '../types';

/** LinkedIn Banner Image: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'LinkedIn Banner Maker: 1584 x 396 Background Photo | YappyKit',
  seoDescription:
    'Make a LinkedIn banner at 1584 × 396 pixels with a line about what you do. Pick colours or a photo, see where your profile photo sits, and download it.',
  heroTitle: 'LinkedIn Banner Maker',
  heroNote:
    'A 1584 × 396 background for your LinkedIn profile, with a line of text sized to fit and the area your profile photo covers marked on the preview.',
  content: {
    howItWorks: [
      'LinkedIn\'s profile background, often called the banner, is 1584 × 396 pixels, four times as wide as it is tall. LinkedIn accepts files up to 8 MB (as of 2026).',
      'Your round profile photo is drawn over the lower left of the banner. Where exactly depends on the screen, so the preview shades roughly that corner. Put your text on the right, or centre it, and it stays clear.',
      'The text is set as large as fits the thin strip and wraps before it shrinks. The preview and the download come from the same layout, drawn on your device. Nothing is uploaded.',
    ],
    steps: [
      'Type a short line, such as what you do or who you help.',
      'Pick a look, or a colour, gradient or photo.',
      'Set the text to the right, and choose the top, middle or bottom.',
      'Download the PNG and upload it in LinkedIn under Edit profile, background photo.',
    ],
    tips: [
      'Right-aligned text avoids the profile photo on every screen size.',
      'Phones crop the sides of the banner a little. Keep the text away from the far right edge too.',
      'One line works better than two. A banner is seen small next to your name.',
      'A calm colour or a soft photo works best. The banner sits behind your photo and name, not in front of them.',
    ],
    faqs: [
      {
        q: 'What size is a LinkedIn banner?',
        a: '1584 × 396 pixels for a personal profile, a 4 to 1 ratio, as a JPG, PNG or GIF under 8 MB (as of 2026). This page makes exactly that size.',
      },
      {
        q: 'Why is part of my banner covered?',
        a: 'LinkedIn draws your profile photo over the lower left of the banner. The shaded corner in the preview shows roughly where. It moves a little between the desktop site and the app, so leave some room around it.',
      },
      {
        q: 'Does this work for a company page?',
        a: 'Company pages use a different cover size, so this banner would be cropped there. This page is made for personal profiles.',
      },
      {
        q: 'Is my picture uploaded?',
        a: 'No. Everything happens in this browser tab, and the file is saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'A banner for a freelance designer that the profile photo never covers',
    paragraphs: [
      'A freelance designer wants her LinkedIn banner to say "Brand identity for small food businesses". The default grey banner says nothing, and the space is the first thing a visitor sees after her name. The catch is the shape. At 1584 × 396 the banner is four times as wide as it is tall, and her profile photo sits on top of the lower left part of it.',
      'Type the line into the title. With the default left alignment, the text runs straight into the shaded corner where the photo goes. Switch the alignment to Right. The text now starts from the right margin and wraps toward the middle, well away from the photo. The title is sized for the strip: big enough to read at a glance, and small enough that eight words fit on two lines.',
      'For the background, pick a dark preset, or set her brand colour as a solid colour and the text to white. If she has a photo of her work, choose Photo and drag it so the interesting part sits on the left, behind where the profile photo goes. The text side then stays calm and readable. "Darken the photo" helps if the right side is busy.',
      'Download the PNG and upload it in LinkedIn under Edit profile, then the camera icon on the background. LinkedIn shows a crop tool; the banner is already the right shape, so accept it as it is. Check it on a phone afterwards. The app shows the banner a little differently from the desktop site, which is why the shaded corner is marked as approximate.',
      'The limits. The position of the profile photo changes with LinkedIn\'s layout and the screen, so the shaded area is a guide, not an exact mask. The text is one block in one font, and the fonts are those your device already has. Company pages and LinkedIn event covers use other sizes, so a banner made here will be cropped if you use it there. LinkedIn may change its sizes; these were checked in December 2026.',
    ],
  },
};

export default copy;
