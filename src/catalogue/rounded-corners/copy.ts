import type { ToolCopy } from '../types';

/** Rounded Corners: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Round the Corners of an Image, with a Transparent Background | YappyKit',
  seoDescription:
    'Give a picture rounded corners with a transparent background: subtle, soft, app icon or pill. Saved as PNG or WebP in your browser, with nothing uploaded.',
  heroTitle: 'Rounded Corners',
  heroNote:
    'Round the corners of a picture and make the cut-away parts transparent. Pick the look, see the radius in pixels, and download a PNG or WebP.',
  content: {
    howItWorks: [
      'Your browser draws the picture inside a rounded rectangle and leaves everything outside it transparent. The work happens in a background worker on your device, and nothing is uploaded.',
      'Each look is a share of the picture\'s short side: Subtle is 4%, Soft is 10%, App icon is 22.5% and Pill is 50%. On a 1000 by 600 picture, App icon is a radius of 135 pixels. My own radius takes an exact number of pixels instead.',
      'Transparency needs a format that can store it. PNG and WebP pictures keep their format. A JPEG comes back as a PNG, because JPEG has no transparent pixels, and the page says so before you press the button.',
    ],
    steps: [
      'Choose a picture, or paste one with Ctrl+V.',
      'Pick how round: Subtle, Soft, App icon, Pill, or your own radius.',
      'Check the preview and the radius in the result line.',
      'Press Round the corners and download the result.',
    ],
    tips: [
      'Pill on a square picture gives a circle. For a round profile picture with a movable circle, use Circle Crop.',
      'For a screenshot in a slide or a blog post, Soft usually looks right without drawing attention.',
      'If the picture will sit on a white page anyway and you need a small file, round it here, then use Image Compressor on the PNG.',
      'App stores apply their own icon mask. Upload the square icon they ask for, and use this tool for mock-ups and web pages.',
    ],
    faqs: [
      {
        q: 'Why did my JPEG come back as a PNG?',
        a: 'The corners are cut to transparent pixels, and JPEG cannot store transparency. Saved as JPEG, the corners would turn black or white. PNG keeps them clear, so the picture sits cleanly on any background.',
      },
      {
        q: 'What radius does an app icon use?',
        a: 'iOS draws its icon mask at about 22.5% of the icon\'s side, with a slightly smoother curve than a plain arc. The App icon look here uses 22.5% of the short side with ordinary round arcs, which is very close at normal sizes.',
      },
      {
        q: 'Is the picture made smaller?',
        a: 'No. The width and height stay the same; only the corners become transparent. The file can be larger than a JPEG original, because PNG stores every pixel without loss.',
      },
    ],
  },
  article: {
    heading: 'Rounding a screenshot for a slide, in pixels',
    paragraphs: [
      'Picture a screenshot of a dashboard, 1600 by 1000 pixels, going onto a dark slide. With square corners it looks pasted on. With rounded corners it looks like a card, the way apps draw their own panels. The question is how round, and the answer depends on the size of the picture, which is why the looks here are shares of the short side rather than fixed pixel values.',
      'On that 1600 by 1000 screenshot, the short side is 1000 pixels. Subtle rounds each corner with a 40 pixel radius, Soft with 100, App icon with 225 and Pill with 500. Pill takes half the short side, so the two short ends become complete half circles and the picture turns into a capsule. A radius of 40 pixels on a 1000 pixel tall picture reads as a gentle curve; on a 100 pixel thumbnail the same 40 pixels would be nearly a circle. Working from the short side keeps the look the same at any size.',
      'The cut-away corners are transparent, which matters for that dark slide. If the corners were filled with white, four white specks would show at the edges. Transparent corners let the slide show through. That is also why a JPEG screenshot comes back as a PNG: JPEG cannot store transparency, so the page switches to PNG and tells you so in the result line before you press the button. A PNG or WebP stays in its own format.',
      'For exact control, choose My own radius and type the number of pixels. Designers often match the corner radius of the surrounding layout, for example 12 pixels to match the cards on a web page. The slider stops at half the short side, because a larger radius would make the curves at each end overlap, and the result would be the same as a pill.',
      'There are honest limits. The corners are plain circular arcs, not the smoother curve that iOS and some design tools use, so a 1024 pixel app icon made here differs from the official mask by a few pixels at the curve. All four corners get the same radius. The picture keeps its size, so rounding a large photo makes a large PNG, and pictures over 8000 pixels on a side are refused rather than risk running a phone out of memory. Camera details and location are not copied into the new file.',
    ],
  },
};

export default copy;
