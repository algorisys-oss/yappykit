import type { ToolCopy } from '../types';

/** Placeholder Image Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Placeholder Image Generator: PNG, JPEG, WebP, SVG | YappyKit',
  seoDescription:
    'Make dummy images of any size as PNG, JPEG, WebP or SVG, with your colours and a label that defaults to the size. Copy a data URI too. Made on your device.',
  heroTitle: 'Placeholder Image Generator',
  heroNote:
    'Set a width and height, pick the colours and a format, and download a placeholder image or copy it as a data URI. It is drawn on this device; nothing is uploaded.',
  content: {
    howItWorks: [
      'The image is a flat background with one line of text in the middle. Leave the label empty and the text is the size, such as 640 × 480. The text is sized to fit: up to 30% of the height, and no wider than 90% of the width.',
      'The preview is an SVG built from your settings. An SVG download is that file. PNG, JPEG and WebP are painted on a canvas in a background worker with the same font size and centring, then encoded by the browser.',
      'The data URI is the image written out as text, ready to paste into an img tag or a CSS background. The SVG one stays readable and short; a raster one is the encoded file in base64.',
    ],
    steps: [
      'Pick a size preset, or type a width and height in pixels.',
      'Choose PNG, JPEG, WebP or SVG.',
      'Set the background and text colours, and type a label if you want something other than the size.',
      'Press the Download button, or copy the data URI.',
    ],
    tips: [
      'Use SVG when you can. It is a few hundred bytes at any size and stays sharp on every screen.',
      'Use the label to say what goes there, such as Hero image or Product photo, so a reviewer knows it is a stand-in.',
      'JPEG has no transparency and adds soft edges to text. PNG is the better choice for a flat raster placeholder.',
      'Swap width and height to get the portrait version of a landscape size.',
    ],
    faqs: [
      {
        q: 'Is anything uploaded?',
        a: 'No. The SVG is built and the raster formats are painted in this tab. Nothing is sent to a server.',
      },
      {
        q: 'What is the largest image I can make?',
        a: 'Up to 8,192 pixels on a side and 40 million pixels in total. Past that, many browsers cannot make the canvas, so the page stops you first.',
      },
      {
        q: 'Which font is the label in?',
        a: 'Your device’s system font. An SVG used as an image cannot load a web font, so the SVG names system fonts, and the canvas uses the same list so the raster files match the preview.',
      },
      {
        q: 'Why does the WebP option fail in my browser?',
        a: 'Some browsers cannot write WebP from a canvas and quietly write PNG instead. The page checks the result and tells you when that happens, so you never get a PNG named .webp.',
      },
    ],
  },
  article: {
    heading: 'Stand-in images for layouts, mockups and tests',
    paragraphs: [
      'A layout needs images before the real ones exist. Say a product page has a 1200 by 630 social card and a 400 by 400 avatar. Choose Social card, 1200 × 630 from the presets, and the preview shows a grey box with 1200 × 630 written across the middle. Choose PNG and press Download placeholder-1200x630.png. The file is a few kilobytes.',
      'For the avatar, choose Avatar, 400 × 400 and switch the format to SVG. The data URI box now holds the whole image as text, starting with data:image/svg+xml. Copy it and paste it straight into an img tag as the src, or into CSS as a background-image. No file to host, and no request to a placeholder service that might be slow, down, or logging your page views.',
      'A label helps when someone else reviews the mockup. Type Hero image into Label and the text changes from the size to those words. Colour helps too. A light grey with dark text reads as a stand-in; a colour close to the final design shows how the layout will balance once the real image is in.',
      'Placeholders are useful in tests as well. An image of exactly 1 by 1, 300 by 250 or 8,192 pixels wide checks how a component handles the extremes. Set the size, download it in each format, and use the files as fixtures. The same settings always give the same SVG, so a test that compares it will not flake.',
      'The tool has limits. Each image is one flat colour and one line of text: no gradients, borders, icons or patterns. The label uses system fonts, so it looks a little different on different devices. Sizes stop at 8,192 pixels a side and 40 million pixels in all. A raster data URI over about 2 MB is not shown, because a string that long is not practical to paste; download the file instead.',
    ],
  },
};

export default copy;
