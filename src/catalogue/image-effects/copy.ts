import type { ToolCopy } from '../types';

/** Image Effects: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Image Effects and Photo Filters Online, Free | YappyKit',
  seoDescription:
    'Try every photo filter on YappyKit in one place: black and white, sepia, duotone, halftone, pencil sketch, film grain and more. Runs in your browser, no upload.',
  heroTitle: 'Image Effects',
  heroNote:
    'Browse every look on this site on your own photo, one click each: black and white, sepia, duotone, pencil sketch, newspaper dots and more. Nothing is uploaded.',
  content: {
    howItWorks: [
      'Each look is one of the site\'s image effects with a preset already chosen. Clicking a look applies it to a small copy of your photo at once, so you can step through them quickly.',
      'Download makes the full-size image with the chosen look in a background worker and saves it in the format it came in.',
      'Effects that work over an area, such as blur, grain or halftone dots, are sized as a share of the photo, so the preview matches the download.',
    ],
    steps: [
      'Choose a photo, drop it on the file box, or paste one with Ctrl+V.',
      'Click through the looks. Press Show original at any time to compare.',
      'When one fits, press Download. For more presets of that look, open its own tool.',
    ],
    tips: [
      'Each look has its own tool with more presets and a Fine-tune slider, such as Sepia Filter or Halftone Generator.',
      'To combine two looks, download the first, open the downloaded file here, and apply the second.',
      'Pencil sketch and Outlines work best on photos with clear shapes; grain and dots work on almost anything.',
    ],
    faqs: [
      {
        q: 'Can I stack several effects?',
        a: 'Not in one go. One look applies at a time. Download the result, open that file again, and add the next look. The order matters: grain then black and white is not the same as black and white then grain.',
      },
      {
        q: 'Is this a photo editor?',
        a: 'No. It applies one whole-picture look at a time. It has no cropping, layers, selections or brushes. For cropping, use Image Crop.',
      },
      {
        q: 'Is my photo uploaded?',
        a: 'No. Every look is applied inside this browser tab, and the photo is saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'One page to try every image effect on your own photo',
    paragraphs: [
      'This site has a separate tool for each image effect, from Grayscale Image to Halftone Generator, and each one explains its effect and offers a few presets. That is the right shape when you know what you want. When you do not, and you only want to see what a photo looks like as a sepia print, a duotone poster or a pencil sketch, opening twenty tools one after another is slow. This page puts one named look from every effect in a single list, applied to your photo with one click.',
      'The looks fall into a few families. Colour changes recolour every pixel on its own: black and white, sepia, toned brown, cyanotype blue, navy and coral duotone, the negative, the solarized fold-over, opposite colours, brighter midtones and dark corners. Poster and Ink on paper reduce the picture to a few flat tones. Soft focus and Crisp blur and sharpen. Relief, Outlines, Neon edges and Pencil sketch draw on the edges in the picture. Film grain, Newspaper dots, Comic book dots and Pixel blocks add a texture. Colour-blind view is a check rather than a style: it shows the photo as someone with deuteranopia, the most common colour blindness, sees it.',
      'Every look uses the same settings as a preset on its own tool, so a look found here comes out the same there. For example, Sepia is Full sepia on Sepia Filter, Newspaper dots is Newspaper on Halftone Generator, and Pixel blocks is the Retro 8-bit look on Pixelate Image, with blocks 3% of the long side. The own tool is where to go next for a stronger or gentler version, because it has more presets and a Fine-tune slider.',
      'The preview is a copy of your photo at most 800 pixels on its long side, which is why each click shows the result at once. Effects that look at a neighbourhood, such as blur, grain, edges and dots, are sized as a share of the long side, so the full-size download has the same look as the preview. The full-size image is made in a background worker, so the page stays responsive on a large photo.',
      'The limits: one look applies at a time, and the looks cannot be stacked in one go; download, open the result, and apply the next. There is no cropping, retouching or selection, so this is not a photo editor. The file name gets -effect added, whichever look you chose. The download keeps JPEG, PNG and WebP, other formats come out as PNG, and the largest image is 24 megapixels, or 10,000 pixels on a side.',
    ],
  },
};

export default copy;
