import type { ToolCopy } from '../types';

/** Image Dithering: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Image Dithering: Floyd-Steinberg, Atkinson & Bayer | YappyKit",
  "seoDescription": "Dither a photo to black and white or a retro palette with Floyd-Steinberg, Atkinson or ordered dithering. Choose the dot size. Runs in your browser.",
  "heroTitle": "Image dithering",
  "heroNote": "Turn a photo into dots: black and white, four greys, handheld green, early PC colours or eight pure colours, with Floyd-Steinberg, Atkinson or ordered dithering. Nothing is uploaded.",
  "content": {
    "howItWorks": [
      "Choose a look and the preview updates at once. Each look is a palette and a method. Black and white uses two colours; the others use four or eight. A photo is reduced to those colours only, and the shades in between are faked with patterns of dots.",
      "Floyd-Steinberg and Atkinson are error diffusion methods: each pixel is set to the nearest palette colour, and the difference is passed on to its neighbours, which gives a fine, natural-looking grain. Ordered dithering uses a fixed 4 by 4 pattern instead, so the result has a regular cross-hatch texture.",
      "The dot size sets how big each dither dot is, as a share of the long side, so the preview and the full-size download look the same. Larger dots give a chunkier, more pixel-art look.",
      "The download is full size and in the same format as your file where the browser can write it. The work runs in a background worker on your device; the photo is never uploaded."
    ],
    "steps": [
      "Pick, paste or drop a photo.",
      "Choose a look, such as Black and white or Handheld green.",
      "Open fine-tune to change the dot size if you want.",
      "Download the dithered image."
    ],
    "tips": [
      "Photos with strong contrast dither best. Brighten a dark photo first.",
      "Atkinson keeps highlights clean and suits faces and bright scenes.",
      "Ordered dithering compresses well as PNG and suits pixel art.",
      "For a print or sticker, use black and white at a larger dot size."
    ],
    "faqs": [
      {
        "q": "What is image dithering?",
        "a": "Dithering shows shades a palette does not have by mixing dots of the colours it does have. From a distance the eye blends the dots, so a pattern of black and white dots reads as grey."
      },
      {
        "q": "What is the difference between Floyd-Steinberg and Atkinson?",
        "a": "Both pass the rounding error of each pixel on to its neighbours. Floyd-Steinberg passes on all of it, which keeps the overall tone accurate. Atkinson, used on the first Macintosh, passes on only three quarters, which gives crisper highlights and darker shadows."
      },
      {
        "q": "What is ordered dithering?",
        "a": "It compares each pixel with a value from a small repeating grid, called a Bayer matrix. The result is a regular pattern rather than random-looking grain, and it looks the same each time."
      },
      {
        "q": "Is my photo uploaded?",
        "a": "No. The image is decoded and dithered in your browser, in a background worker, and the download is made on your device."
      }
    ]
  },
  "article": {
    "heading": "Making shades from dots: how dithering works",
    "paragraphs": [
      "Early computer screens and printers could show only a few colours, sometimes only black and white. Dithering was how they showed photographs anyway. Instead of a smooth grey, a printer laid down a pattern of black dots on white paper, dense in dark areas and sparse in light ones, and from normal viewing distance the eye blended them into tone.",
      "The simplest approach, rounding every pixel to the nearest available colour, fails badly. A soft gradient turns into a few hard bands, and every mid-grey becomes either solid black or solid white. Dithering fixes this by accepting a little noise in exchange for keeping the average brightness of each area right.",
      "Error diffusion is the most common way to do that. Floyd-Steinberg, published in 1976, works through the image row by row. Each pixel is rounded to the nearest palette colour, and the error, how far the rounding moved it, is shared among the pixels to its right and below, which have not been processed yet. Over a whole area, the errors cancel out and the tone is preserved. Atkinson dithering, written for the original Apple Macintosh, shares only six eighths of the error, so small errors fade away; highlights stay white and shadows go deeper, which gave early Mac pictures their crisp look.",
      "Ordered dithering takes a different approach. A small grid of thresholds, the Bayer matrix, is tiled across the image, and each pixel is nudged up or down by its threshold before rounding. Because the pattern is fixed, the result is a regular cross-hatch and it does not shimmer when used for animation, which is why games used it.",
      "Today dithering is used mostly for its look: retro game art, zines, posters, stickers and e-paper displays that really do have only a few shades. The palettes here cover the common ones, and a larger dot size exaggerates the effect for a deliberately low-resolution style."
    ]
  }
};

export default copy;
