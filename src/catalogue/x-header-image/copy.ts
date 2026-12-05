import type { ToolCopy } from '../types';

/** X Header Image: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'X Header Maker: 1500 x 500 Twitter Banner | YappyKit',
  seoDescription:
    'Make an X (Twitter) header at 1500 × 500 pixels. Add a line of text, a colour or a photo, see where your profile photo sits, and download a PNG or JPEG.',
  heroTitle: 'X Header Maker',
  heroNote:
    'A 1500 × 500 header for your X profile, with a line of text sized to fit and the corner your profile photo covers marked on the preview.',
  content: {
    howItWorks: [
      'The header on an X profile, formerly Twitter, is 1500 × 500 pixels, three times as wide as it is tall.',
      'Your round profile photo is drawn over the lower left of the header, and some screens trim a little from the top and bottom. The preview marks roughly where the photo goes, so you can keep text away from it.',
      'The text is set as large as fits and wraps before it shrinks. The preview and the download come from the same layout, drawn on your device. Nothing is uploaded.',
    ],
    steps: [
      'Type a line about you or your project.',
      'Pick a look, or a colour, gradient or photo.',
      'Set the text to the right or centre, so the profile photo does not cover it.',
      'Download the PNG or JPEG and set it under Edit profile on X.',
    ],
    tips: [
      'Right-aligned text and the Middle position keep clear of the photo and of the trimmed edges.',
      'A header is mostly seen behind your name. A simple background reads better than a busy one.',
      'Wide landscape photos suit a header. Drag the photo to choose which slice of it shows.',
      'Use the same colours as your profile photo, so the two look like one piece.',
    ],
    faqs: [
      {
        q: 'What size is an X header?',
        a: '1500 × 500 pixels, a 3 to 1 ratio. X accepts JPG and PNG headers. This page makes exactly that size.',
      },
      {
        q: 'Why is part of my header hidden?',
        a: 'Your profile photo is drawn over the lower left corner, and on some screens X trims a little from the top and bottom. The shaded circle in the preview shows roughly where the photo sits.',
      },
      {
        q: 'Does this work for Twitter?',
        a: 'Yes. X is the new name for Twitter, and the header size did not change.',
      },
      {
        q: 'Is my photo uploaded?',
        a: 'No. The header is drawn in this browser tab and saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'A header for a newsletter writer, clear of the profile photo',
    paragraphs: [
      'A writer runs a weekly newsletter about city cycling and wants her X header to say so: "Weekly notes on safer streets, every Sunday". The header is the widest thing on her profile, but it is also partly covered. Her round profile photo sits over its lower left corner, and her name and bio sit just below.',
      'Type the line as the title. With left alignment and the Bottom position, the words would run into the photo, and the preview shows that with the shaded circle. Set the alignment to Right and the position to Middle. The text now sits on the right half, centred top to bottom, away from the photo and away from the top and bottom edges that some screens trim.',
      'For the background she has a wide photo of a bike lane. Choose Photo and pick it. At 1500 × 500 the frame is much wider than a phone photo, so the top and bottom of the photo are cropped. Drag the photo up or down until the lane runs across the frame. If the right side is busy, raise "Darken the photo" until the white text is easy to read. Leave a logo out: her profile photo is already the logo, and two would compete.',
      'Download the JPEG, which is much smaller than a PNG for a photo, and set it on X under Edit profile. X shows its own crop step; the header is already the right shape, so keep it as it is. Then look at the profile on a phone. If the text looks crowded there, move it to Centre and shorten it.',
      'Limits. The position of the profile photo depends on the screen and on X\'s layout at the time, so the shaded circle is approximate, not exact. The text is one block in one style, and it uses fonts every device already has rather than your own brand font. X compresses uploaded images, so fine detail is softened. If X changes its header size, this page will need to change too; it was checked in December 2026.',
    ],
  },
};

export default copy;
