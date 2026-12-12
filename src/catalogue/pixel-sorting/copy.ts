import type { ToolCopy } from '../types';

/** Pixel Sorting: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Pixel Sorting: Glitch Art by Brightness or Hue | YappyKit",
  "seoDescription": "Make glitch art by sorting the pixels of a photo along rows or columns, by brightness or hue, inside a brightness range you choose. In your browser.",
  "heroTitle": "Pixel sorting",
  "heroNote": "Sort the pixels of a photo into streaks, by brightness or by hue, down the columns or across the rows. Choose which brightness range melts and which stays sharp. Nothing is uploaded.",
  "content": {
    "howItWorks": [
      "Pixel sorting takes runs of pixels along each row or column and puts them in order, dark to light. Sorting a whole row turns it into a smooth gradient. Sorting only some pixels leaves the rest of the picture in place, which is what makes the effect: parts of the photo melt into streaks while edges and shapes survive.",
      "The brightness range decides which pixels are sorted. Pixels brighter than the low value and darker than the high value form the runs; anything outside, such as deep shadows, interrupts a run and stays where it is. The slider sets the low value, so moving it down sorts more of the image.",
      "Sort by brightness for the classic look, or by hue to group colours into bands. Sort down the columns for drips and melting, or across the rows for streaks like a fast-moving train.",
      "Runs are sorted in a background worker on your device, at full size. The photo is never uploaded."
    ],
    "steps": [
      "Pick, paste or drop a photo.",
      "Choose a look, such as Melt the midtones.",
      "Open fine-tune and move the slider to sort more or less of the image.",
      "Download the result."
    ],
    "tips": [
      "Photos with a bright sky and a dark foreground give the clearest effect: try Highlights only.",
      "Portraits look striking sorted down the columns with the face mostly kept.",
      "Hue sorting works best on colourful photos.",
      "Rotate a photo before sorting to make the streaks run at an angle."
    ],
    "faqs": [
      {
        "q": "What is pixel sorting?",
        "a": "It is a glitch art technique that rearranges the pixels in each row or column of an image into order, usually by brightness. Sorting only pixels within a brightness range keeps part of the image recognisable while the rest melts into streaks."
      },
      {
        "q": "Who invented pixel sorting?",
        "a": "The technique was popularised around 2010 by the artist Kim Asendorf, whose Processing script ASDFPixelSort is still widely used and adapted."
      },
      {
        "q": "Why does part of my photo stay the same?",
        "a": "Only pixels inside the brightness range are sorted. Pixels outside it, such as very dark shadows, are left in place and break the streaks. Lower the slider to include more of the image."
      },
      {
        "q": "Does it change the colours?",
        "a": "No. Pixel sorting only moves pixels around. Every colour in the result was already in the photo."
      }
    ]
  },
  "article": {
    "heading": "Glitch art from order: how pixel sorting works",
    "paragraphs": [
      "Most image effects change pixels. Pixel sorting only moves them. Take one row of a photo, read its pixels and sort them from darkest to lightest, and the row becomes a smooth gradient made from exactly the same colours. Do it to every row and the whole photo becomes stripes. The art of pixel sorting is in deciding which pixels to sort and which to leave alone.",
      "The common answer is a threshold. Walking along a row, pixels whose brightness falls inside a chosen range are gathered into a run, and the run ends at the first pixel outside the range. Each run is sorted on its own and put back in the same place. Dark outlines and bright highlights act as walls, so the structure of the photo survives and the areas between them melt.",
      "The direction and the sort key change the character. Sorting down the columns gives a dripping, melting look, a favourite for portraits and album covers. Sorting across the rows gives horizontal speed streaks. Sorting by hue instead of brightness groups reds, greens and blues into bands, which turns a colourful scene into something close to a spectrum.",
      "The technique became widely known through the work of Kim Asendorf around 2010 and spread through the glitch art community, alongside data bending and deliberate file corruption. Unlike those, pixel sorting is predictable and controllable: the same settings give the same result, so it can be tuned until it looks right.",
      "A good starting point is the midtones: sort everything between quite dark and quite bright, so shadows and highlights hold the shape. From there, narrowing the range to just the highlights makes a sky dissolve while the land stays sharp, and widening it to the whole brightness range turns the photo into pure gradient. Every colour in the result was already in the photo; only the order has changed."
    ]
  }
};

export default copy;
