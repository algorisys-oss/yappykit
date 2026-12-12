import type { ToolCopy } from '../types';

/** Average Color Finder: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Average Color of an Image: Hex, RGB & Palette | YappyKit",
  "seoDescription": "Find the average colour of an image as hex, RGB and HSL, plus the colours it is mostly made of and a CSS placeholder for loading. In your browser.",
  "heroTitle": "Average colour finder",
  "heroNote": "Open an image to get its average colour as hex, RGB and HSL, the six colours it is mostly made of, and a CSS loading placeholder built from it. The image stays on your device.",
  "content": {
    "howItWorks": [
      "The average colour is the mean of every visible pixel in the image. It is useful as a background behind the image, as a placeholder while it loads, or to tag images by colour. Transparent pixels are ignored and partly transparent ones count less, so a logo on a transparent background averages its ink, not the empty space.",
      "Averaging mixes every colour together, so a colourful photo often averages to a muted brown or grey. That is why the tool also shows the colours the image is mostly made of: six real colours from the picture, each with the share of the image it covers.",
      "The loading placeholder is CSS that paints the average colour with a soft four-colour gradient made from the image's four quarters. Put it on the image's container and visitors see roughly the right colours while the image downloads.",
      "The image is read at a small size on your device, which is enough for an accurate average. It is never uploaded."
    ],
    "steps": [
      "Pick, paste or drop an image.",
      "Read the average colour and copy it as hex, RGB or HSL.",
      "Click any of the main colours to copy it.",
      "Copy the placeholder CSS if you want it for a web page."
    ],
    "tips": [
      "Use the average colour behind an image in a card, so the edges blend in.",
      "For an accent colour, a main colour usually looks better than the average.",
      "A placeholder in the right colours makes a page feel faster while images load.",
      "For a full brand palette from one of these colours, try the Color Shades Generator."
    ],
    "faqs": [
      {
        "q": "How do I find the average colour of an image?",
        "a": "Open the image here. The tool adds up every visible pixel and divides by the count, then shows the result as a hex code, RGB and HSL that you can copy."
      },
      {
        "q": "Why is the average colour brown or grey?",
        "a": "Averaging mixes all the colours in the image. Opposite colours cancel each other out, so a colourful photo averages to a muted colour. The list of main colours shows the real colours the image contains."
      },
      {
        "q": "What is the dominant colour?",
        "a": "The colour that covers the largest part of the image. It is the first in the list of main colours, with its share shown as a percentage."
      },
      {
        "q": "Is the image uploaded?",
        "a": "No. The image is decoded and measured in your browser."
      }
    ]
  },
  "article": {
    "heading": "Average colour, dominant colour and loading placeholders",
    "paragraphs": [
      "Every image has an average colour: add up the red, green and blue values of all its pixels and divide by how many there are. The result is one colour that stands for the whole picture. Websites use it behind images, so the space looks right before the image arrives; photo libraries use it to sort and search by colour; designers use it to pick a background that sits comfortably with a picture.",
      "The average has a well-known quirk. Because it mixes everything, colours on opposite sides of the colour wheel cancel each other out. A photo of red flowers among green leaves averages to a muddy brown, a colour that appears nowhere in it. For many uses that is fine, since a background in that colour still harmonises with the picture. For an accent colour, it is usually wrong.",
      "That is why the dominant colours matter too. This tool groups the image's pixels into six clusters of similar colour and shows the real pixel closest to the middle of each, ordered by how much of the image it covers. The first is the dominant colour. Together they show what the image is actually made of, which is better for picking a brand or accent colour.",
      "Transparency needs care. A logo on a transparent background is mostly empty pixels, and counting those as black or white would ruin the answer. Here each pixel is weighted by its opacity, so fully transparent pixels count for nothing and the average reflects the visible ink.",
      "The placeholder CSS goes a step further than a single colour. It splits the image into quarters, averages each, and paints two soft gradients, top and bottom, over the overall average. While a large photo downloads, the space it will fill shows its rough light and colour, a cheap trick that makes pages feel faster without any extra download."
    ]
  }
};

export default copy;
