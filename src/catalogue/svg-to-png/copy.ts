import type { ToolCopy } from '../types';

/** SVG to PNG: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'SVG to PNG Converter: Any Size, Transparent or Not | YappyKit',
  seoDescription:
    'Turn an SVG into a sharp PNG, JPEG or WebP at 1×, 2×, 4× or an exact width, with a transparent or coloured background. Runs in your browser, no upload.',
  heroTitle: 'SVG to PNG',
  heroNote:
    'Open or paste an SVG, choose the size you need, and download a PNG, JPEG or WebP. The picture is drawn as vectors at that size, so it comes out sharp.',
  content: {
    howItWorks: [
      'The SVG is parsed in a background worker, and its root width and height are set to the size you chose. If it has no viewBox, its own size becomes one, so the drawing scales instead of being cropped.',
      'Your browser then draws that SVG as an image onto a canvas of exactly that many pixels, and saves the canvas in the format you picked. Because the size is set in the SVG itself, every browser draws the vectors at full size rather than enlarging a small bitmap.',
      'Drawing an SVG as an image never runs scripts in it and never loads files it points to on other servers. Embedded images, written into the file as data, do draw.',
    ],
    steps: [
      'Choose an SVG file, drop one on the page, or paste SVG code and press Use pasted code.',
      'Pick a size: 1×, 2× or 4× the SVG\'s own size, or Exact width to type a width in pixels. The height follows the shape.',
      'Pick PNG, JPEG or WebP, and choose a transparent background or a colour.',
      'Check the preview, then press the Download button.',
    ],
    tips: [
      'For an app icon or a retina screen, 2× is the usual choice; 4× suits print at small sizes.',
      'JPEG has no transparency, so transparent areas get the background colour you choose.',
      'If text in the SVG looks wrong, the font it names is not on your device. Convert text to outlines in your editor first.',
      'An SVG with no size of its own is treated as 300 × 150 pixels at 1×, the size a browser gives it.',
    ],
    faqs: [
      {
        q: 'Will the PNG be blurry?',
        a: 'No. The SVG is drawn as vectors at the exact output size, so curves and text are as sharp as the format allows at that size.',
      },
      {
        q: 'What is the largest size I can make?',
        a: 'The longest side is capped at 8,192 pixels. Past that, some browsers fail to draw a canvas at all, so the page caps the size and tells you.',
      },
      {
        q: 'Why are some parts of my SVG missing in the PNG?',
        a: 'Parts that load from another server, such as a linked image or web font, do not load when an SVG is drawn as an image. Embed the image in the file, or convert text to outlines, and it will appear.',
      },
      {
        q: 'Is my SVG uploaded to convert it?',
        a: 'No. The conversion runs in this browser tab, and the file never leaves your device.',
      },
    ],
  },
  article: {
    heading: 'Making app icons from one SVG',
    paragraphs: [
      'Say you have icon.svg, a 64 × 64 logo with a viewBox of 0 0 64 64, and you need PNGs for a web app manifest: 192 and 512 pixels square. Open the file here and choose Exact width. Type 192 and the output line reads 192 × 192 px. Leave Transparent background ticked, keep PNG, and press Download PNG. Then type 512 and download again. Each file is drawn fresh from the vectors, so the 512-pixel version is as crisp as the 192 one.',
      'The scale buttons are quicker for screens. A button icon shown at 24 CSS pixels needs 48 real pixels on most phones and laptops, and 72 on some phones. With a 24-unit SVG, 2× gives you 48 × 48 and 4× gives you 96 × 96, which also covers the 3× screens with room to spare. The output line shows the exact size before you download, so there is no guessing.',
      'Backgrounds need a moment\'s thought. A PNG or WebP with a transparent background sits cleanly on any page colour. A JPEG cannot store transparency, so when you pick JPEG the page asks for a background colour and fills it in. If you need a PNG with a solid background, untick Transparent background and choose the colour. A logo for a dark slide deck might want #0f172a behind it.',
      'Sharpness depends on how the SVG is drawn, which is why the page rewrites the size inside the SVG rather than stretching a small image. Some browsers draw an SVG image at its own size first and then scale the result, which blurs a 24-pixel icon blown up to 512. Setting width and height in the file itself avoids that in every browser.',
      'There are limits. Anything the SVG loads from elsewhere, such as a linked photo or a web font, does not load, because browsers block outside resources in SVG images. Fonts that are not on your device are replaced. The longest side is capped at 8,192 pixels. A few browsers refuse to export a canvas that an SVG with embedded HTML was drawn into, and the page tells you when that happens. WebP is offered only where the browser can write it.',
    ],
  },
};

export default copy;
