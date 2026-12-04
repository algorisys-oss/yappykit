import type { ToolCopy } from '../types';

/** Image Viewer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Image Viewer: Open, Zoom and Inspect Any Image, HEIC Too | YappyKit',
  seoDescription:
    'Open any image in your browser, HEIC included, and zoom to the pixel. See transparency on a checkerboard and read the hex colour under the pointer. No upload.',
  heroTitle: 'Image Viewer',
  heroNote:
    'Open an image to see it at any zoom, with transparency shown as a checkerboard, and read the exact colour of any pixel. The file is opened on this device and never uploaded.',
  content: {
    howItWorks: [
      'The image is decoded by your browser, in this tab. iPhone HEIC photos, which most browsers cannot show, are converted to pixels on this device first. The picture is then drawn once at its full size.',
      'Zooming and moving only scale and shift that drawing, so nothing is decoded again. From 200% upward each image pixel is drawn as a sharp square, not smoothed, so you can see the real pixels.',
      'When you point at the picture, the page reads the pixel under the pointer from the full-size drawing and shows its position, its colour as a hex code and its transparency.',
    ],
    steps: [
      'Choose an image, drop it on the page, or paste one.',
      'Read its size in pixels and its file size above the picture.',
      'Zoom with the buttons, the mouse wheel, or the + and - keys. Drag, or use the arrow keys, to move around.',
      'Point at any part of the picture to read the colour of that pixel.',
    ],
    tips: [
      'Press 0 to fit the whole image in the view, and 1 to see it at 100%, one image pixel to one screen pixel.',
      'The checkerboard shows through wherever the image is transparent. A logo that should be transparent but shows a white box has a white background in the file itself.',
      'Small icons open at 100%, not stretched to fill the view. Zoom in to see each pixel.',
      'To copy a colour into CSS, point at it and type the hex code shown below the picture.',
    ],
    faqs: [
      {
        q: 'Is my image uploaded?',
        a: 'No. The file is read and decoded by your browser in this tab. HEIC conversion also runs on this device. Nothing is sent to a server.',
      },
      {
        q: 'Which formats can it open?',
        a: 'Anything your browser can decode: JPEG, PNG, GIF, WebP, AVIF, BMP, ICO and SVG in every current browser, and HEIC from iPhones through a converter that runs in the page. TIFF opens only in Safari, because the other browsers do not decode it.',
      },
      {
        q: 'Is the colour readout exact?',
        a: 'It is the pixel value after your browser decoded the file and applied its colour profile, which is what any web page shows. For a PNG without a colour profile, that is the value stored in the file. For a JPEG it can differ by a level or two from what an editor that ignores profiles reports.',
      },
      {
        q: 'Why does an animated GIF not move?',
        a: 'The viewer draws the first frame, so it can read pixels from it. To watch the animation, open the file in a browser tab directly.',
      },
      {
        q: 'Is there a size limit?',
        a: 'Images up to 100 megapixels open. Larger ones need more memory than a browser tab can count on, so the page says so instead of failing silently.',
      },
    ],
  },
  article: {
    heading: 'Checking a logo before it goes on the website',
    paragraphs: [
      'A designer sends you logo.png and says it has a transparent background. Open it here. The size line reads 512 × 512 pixels, 38.4 KB, PNG. If the area around the logo shows the grey and white checkerboard, the background really is transparent. If it shows solid white, the file has a white background, and it will show as a white box on a coloured page header.',
      'Next, check the brand colour. Point at the middle of the blue shape, and the readout below the picture shows something like #1d4ed8, x 240, y 180, alpha 100%. Compare that hex code with the one in the style guide. A difference of one or two in a channel usually comes from a colour profile. A larger difference means the logo was exported with the wrong colour.',
      'Then look at the edges. Press + until the zoom reads 800%. Each image pixel is now a sharp square eight screen pixels wide. A clean logo has a thin band of partly transparent pixels along its curves, and the readout shows alpha values between 0% and 100% there. A logo with jagged steps and no partly transparent pixels was exported without anti-aliasing and will look rough on screen.',
      'The same steps answer other everyday questions. You can check the real pixel size of a screenshot before you post it, or whether a product photo is large enough for a print. You can also open an iPhone HEIC photo on a Windows PC that has no viewer for it, or find which pixel in a sprite sheet is off by one colour.',
      'The viewer has limits. It shows one image at a time and does not edit it; to change the size or the format, use the resizer or the converter. It shows only the first frame of an animated GIF or WebP. TIFF opens only in Safari. The colour readout reports the value after the browser applied the file’s colour profile, which is what a web page shows, but not always what a print workflow uses.',
    ],
  },
};

export default copy;
