import type { ToolCopy } from '../types';

/** Instagram Story Image: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Instagram Story Image Maker: 1080 x 1920 | YappyKit',
  seoDescription:
    'Make an Instagram Story or Reel cover at 1080 × 1920 with your text kept clear of the app buttons. Add a colour or photo and download a PNG or JPEG.',
  heroTitle: 'Instagram Story Image Maker',
  heroNote:
    'A 1080 × 1920 story with your words kept inside the area the app does not cover, sized to fit, from a colour, a gradient or your own photo.',
  content: {
    howItWorks: [
      'Stories and Reels fill a phone screen at 1080 × 1920 pixels, a ratio of 9 to 16. The app draws your name, the progress bar and the reply box on top of the picture, at the top and the bottom.',
      'Meta asks for roughly the top and bottom 250 pixels to be left free of text. The preview marks the band in between, and the title and logo are placed inside it automatically. The background still fills the whole frame.',
      'The text is sized to fit that band, wrapping before it shrinks. The preview and the download come from the same layout, drawn on your device. Nothing is uploaded.',
    ],
    steps: [
      'Type the title, and a subtitle if you want one.',
      'Pick a look, or a colour, gradient or photo.',
      'Choose where the text sits: top, middle or bottom of the safe band.',
      'Download the PNG or JPEG and add it to your story.',
    ],
    tips: [
      'Use Middle for most stories. The app\'s own stickers and links tend to end up near the top and bottom.',
      'A tall phone photo fits a story best. A landscape photo is cropped hard at the sides; choose "Show the whole photo" to keep all of it on a blurred copy.',
      'Keep it to one idea. A story is seen for about five seconds.',
      'The same size works as a Reel cover and for TikTok and YouTube Shorts covers.',
    ],
    faqs: [
      {
        q: 'What size is an Instagram story?',
        a: '1080 × 1920 pixels, a 9 to 16 ratio. Instagram scales other sizes to fit, often with bars or a crop.',
      },
      {
        q: 'Where is the safe zone in a story?',
        a: 'Meta\'s guidance is to keep about the top and bottom 250 pixels clear of text and logos (as of 2026). The app\'s name bar and reply box sit there. This page keeps your text out of those strips.',
      },
      {
        q: 'Can I use this for a Reel cover?',
        a: 'Yes. A Reel cover is also 1080 × 1920. In the profile grid it is cropped to a 3 to 4 rectangle around the centre, so keep the title in the middle.',
      },
      {
        q: 'Is my photo uploaded?',
        a: 'No. The picture is drawn in this browser tab and saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'Announcing a new video in a story without the app covering your words',
    paragraphs: [
      'A cooking channel has a new video out and wants a story that says "New recipe: 15 minute ramen" with a link sticker under it. The trap with stories is that the app covers part of every one. Your name and the progress bar sit over the top, and the reply box sits over the bottom. Text placed there by eye on a computer often ends up hidden on a phone.',
      'This page works around that for you. The story is 1080 × 1920, and the preview marks a band from 250 pixels below the top to 250 pixels above the bottom. Meta\'s guidance is to keep text out of roughly those strips. The title and subtitle are always laid out inside the band, so whatever you type, it cannot drift under the reply box.',
      'Type the title and set the subtitle to "Link below". Choose Photo and pick a still from the video. If it is a landscape frame, the frame is cropped to the tall story shape, keeping the middle. Drag it until the bowl is in view. If you would rather keep the whole frame, choose "Show the whole photo": the frame sits in the middle and a blurred copy of it fills the space above and below. Raise "Darken the photo" until the white title reads clearly, and set the text to Top so the lower half stays free for the link sticker.',
      'Download the JPEG and add it to your story from your phone. Place the link sticker under the title, not at the very bottom, where it would crowd the reply box. If you post the same video as a Reel, the same picture works as its cover. In the profile grid the cover is cropped around the centre, which is where the title already is.',
      'The limits. The safe band is a rule of thumb from Meta, not a promise for every phone, and taller screens show a little more at the edges. The text is one block, so it cannot be split with a gap for a sticker in the middle; place stickers in the app instead. Fonts are those already on your device, so they differ a little between phones and computers. And platforms change their layouts, so check a test story before an important post.',
    ],
  },
};

export default copy;
