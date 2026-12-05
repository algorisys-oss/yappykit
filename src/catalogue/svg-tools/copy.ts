import type { ToolCopy } from '../types';

/** SVG Viewer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'SVG Viewer: Open, Zoom and Read SVG Files Safely | YappyKit',
  seoDescription:
    'Open or paste an SVG and see it on a checkerboard, light or dark background. Zoom in, and read its source with line numbers. Scripts inside never run.',
  heroTitle: 'SVG Viewer',
  heroNote:
    'Open an SVG file or paste its code. You see the picture on the background you choose, at any zoom, with the source beside it. The file stays on your device.',
  content: {
    howItWorks: [
      'The page reads the file as text, checks that it is well-formed XML with an <svg> root, and reads its width, height and viewBox. That work runs in a background worker, so a large file does not freeze the page.',
      'The picture is then shown as an image, the same way a browser shows an SVG in an <img> tag. In that mode a browser never runs scripts in the file and never loads anything it points to on the network.',
      'The source is listed as plain text with line numbers. Nothing in it is ever turned into live page markup.',
    ],
    steps: [
      'Choose an SVG file, drop one on the page, or paste SVG code and press Use pasted code.',
      'Pick a background: checkerboard to see transparency, or light or dark to see how it sits on a page.',
      'Zoom with the minus and plus buttons, or press Fit or Actual size.',
      'Scroll down to read the source, or press Copy source to copy it.',
    ],
    tips: [
      'An icon that looks fine on white can vanish on a dark background. Check both before you ship it.',
      'If the size line says the file has no size of its own, a browser shows it at 300 × 150 pixels. Add width and height, or a viewBox, to fix that.',
      'Zoom far in to check that edges and joins meet cleanly. Vector shapes stay sharp at any zoom.',
      'The checkerboard shows which parts are transparent and which are filled white.',
    ],
    faqs: [
      {
        q: 'Is it safe to open an SVG I do not trust here?',
        a: 'Yes. The page shows the file as an image, and browsers never run scripts in an SVG shown that way, and never load external files from it. The source is shown as text. Nothing is uploaded.',
      },
      {
        q: 'Why does my SVG look different here than in my editor?',
        a: 'Usually because it uses a font your device does not have, or because the editor ignores the viewBox. Text in a missing font draws in a fallback. The SVG Inspector lists the fonts a file names.',
      },
      {
        q: 'Why does my SVG show at 300 by 150 pixels?',
        a: 'That is the size a browser gives an SVG image that sets neither width and height nor a viewBox. Add a viewBox such as viewBox="0 0 24 24" and the picture keeps its shape at any size.',
      },
      {
        q: 'Can I edit the SVG here?',
        a: 'No. This page only shows the file. To make it smaller use the SVG Optimizer, and to turn it into a PNG use SVG to PNG.',
      },
      {
        q: 'Does it open compressed .svgz files?',
        a: 'No. A .svgz file is gzip-compressed. Unzip it to a plain .svg first, then open that.',
      },
    ],
  },
  article: {
    heading: 'Checking a logo file before it goes on a website',
    paragraphs: [
      'A designer sends you logo.svg and asks you to put it in the site header. Before you do, it is worth a look. Open it here and the size line reads, for example, "180 × 40 px · viewBox 0 0 180 40". That means the logo has a fixed size of its own, and its drawing area matches that size, so it will scale cleanly if your CSS sets a different width.',
      'Now switch the background. The site header is dark, so press Dark. A common surprise shows up at once: the wordmark is black text with no fill set, so it disappears against the dark header. On the checkerboard you can also see whether the logo has a white box behind it. A white rectangle on a dark header looks like a sticker, and the fix is in the file, not the CSS. Both checks take a few seconds and save a round trip after the page goes live.',
      'Zoom in to 800% and look at the edges. A logo exported from a drawing program sometimes has tiny gaps between shapes that should touch. At normal size they are invisible, but on a high-density phone screen they can show as thin light lines. The zoom here redraws the vector shapes at the new size, so what you see at 800% is what the file really contains, not a blurred bitmap.',
      'Then scroll to the source. The line numbers make it easy to talk about the file: "line 14 has a hard-coded font-family" is a clear request to send back to the designer. Look for a <title> element, which screen readers use as the image name, and for <text> elements, which depend on fonts the visitor may not have. If you see a <script> element, the viewer flags it at the top. It did not run here, but you would not want it in a file you paste inline into your page.',
      'The viewer has limits. It shows the file the way a browser draws an SVG image, which is the safe way, so anything that only works when the SVG is inline in a page will not show: scripts, hover effects, and links to external images or fonts. Text set in fonts you do not have is drawn in a fallback font. Very large files, past 30 MB of text, are refused, and the source list shows the first 4,000 lines, though Copy source copies all of them.',
    ],
  },
};

export default copy;
