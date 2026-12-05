import type { ToolCopy } from '../types';

/** YouTube Banner Image: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'YouTube Banner Maker: 2560 x 1440 with Safe Area | YappyKit',
  seoDescription:
    'Make a YouTube channel banner at 2560 × 1440 with your text kept inside the 1546 × 423 area every device shows. Colour or photo, under 6 MB.',
  heroTitle: 'YouTube Banner Maker',
  heroNote:
    'A 2560 × 1440 channel banner with your text placed inside the 1546 × 423 middle strip that shows on phones, computers and TVs alike.',
  content: {
    howItWorks: [
      'YouTube asks for a channel banner of 2560 × 1440 pixels, under 6 MB. It never shows all of it on one screen. A TV shows the whole picture, a computer shows a wide strip across the middle, and a phone shows only the centre.',
      'The part every device shows is the middle 1546 × 423 pixels. The preview marks it with a solid line, and the strip a computer shows with a dashed one. Your title and logo are always placed inside the safe area; the background fills the whole frame.',
      'The full-size banner is drawn in a background worker, so the page stays responsive while 3.7 million pixels are painted. The JPEG is kept under YouTube\'s 6 MB limit. Nothing is uploaded.',
    ],
    steps: [
      'Type your channel name or tagline, and a subtitle such as your upload day.',
      'Pick a look, or a colour, gradient or wide photo.',
      'Check the preview: the text sits inside the solid line, the background reaches the edges.',
      'Download the PNG or JPEG and upload it under Customise channel, Branding.',
    ],
    tips: [
      'Put everything that must be read inside the solid line. The rest of the banner is decoration that only some screens show.',
      'A wide landscape photo suits the banner. Drag it so the interesting part sits in the middle strip.',
      'Use a short title. On a phone the safe area is shown only a few hundred pixels wide.',
      'If a PNG with a photo is over 6 MB, use the JPEG, which is made to fit.',
    ],
    faqs: [
      {
        q: 'What size is a YouTube banner?',
        a: '2560 × 1440 pixels, under 6 MB. YouTube accepts banners from 2048 × 1152, but 2560 × 1440 looks sharp on large screens.',
      },
      {
        q: 'What is the YouTube banner safe area?',
        a: 'The middle 1546 × 423 pixels. That strip is shown on every device: phones, tablets, computers and TVs. Text or a logo outside it is cut off somewhere.',
      },
      {
        q: 'Why does my banner look cut off on a computer?',
        a: 'A computer shows a 2560 × 423 strip across the middle of the banner, not the whole picture. Only a TV shows all 2560 × 1440. The dashed line in the preview marks the computer view.',
      },
      {
        q: 'Will a 2560 × 1440 picture slow my browser?',
        a: 'The preview is drawn small. The full-size file is drawn in a background worker, so the page stays usable while it is made.',
      },
      {
        q: 'Is anything uploaded?',
        a: 'No. Your text, photo and logo stay in this browser tab, and the banner is saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'Why most YouTube banners lose their text, and how to keep yours',
    paragraphs: [
      'A YouTube banner is a strange shape to design for. You make one picture of 2560 × 1440 pixels, and YouTube shows a different part of it on each kind of screen. A TV shows the whole thing. A computer shows a 2560 × 423 strip through the middle. A phone shows less still. Banners made by eye on a computer often put the channel name near the left or right edge, and on a phone the name is simply gone.',
      'The fix is a rule YouTube publishes: keep text and logos inside the middle 1546 × 423 pixels, the area every device shows. This page applies the rule for you. The title, subtitle and logo are laid out inside that strip, with a margin. The background, whether a colour, a gradient or a photo, still fills the full 2560 × 1440, so a TV does not show empty bars.',
      'Take a gaming channel called "Pixel Lane" that uploads on Fridays. Type "Pixel Lane" as the title and "New videos every Friday" as the subtitle, and set the text to Centre. Pick a gradient, or a wide screenshot as the photo. Drag the screenshot until the interesting part sits behind the safe area. The solid line shows the safe area and the dashed line the computer view, so you can see at once what each screen will show.',
      'Download the banner. A PNG of a gradient is small. A PNG of a busy screenshot can be over 6 MB, YouTube\'s limit, and the page says so after saving. The JPEG button lowers the quality only as far as it needs to so the file fits under 6 MB. Upload it in YouTube Studio under Customise channel, Branding. YouTube shows a preview of each device; the text should sit in the middle of all three.',
      'The limits. The safe area and the 6 MB limit are YouTube\'s published figures as of 2026, and YouTube may change them. The text is one block in one style, and the fonts are those your device already has, so the letters look a little different on Windows and on a Mac. There is no free placement of several elements. A photo smaller than 2560 × 1440 is enlarged to fill the frame and will look soft on a large TV.',
    ],
  },
};

export default copy;
