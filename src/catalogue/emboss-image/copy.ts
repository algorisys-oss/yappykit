import type { ToolCopy } from '../types';

/** Emboss Image: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Emboss Image Online: Grey Relief Effect in Your Browser | YappyKit',
  seoDescription:
    'Turn a photo into a grey relief that looks pressed into metal or stamped into paper. It runs in your browser, nothing is uploaded, and the format is kept.',
  heroTitle: 'Emboss an Image',
  heroNote:
    'Turn a photo or logo into a grey relief, raised like a coin or pressed in like a stamp. The image is changed in this browser tab and never uploaded.',
  content: {
    howItWorks: [
      'Brightness is read as height. A 3x3 emboss kernel compares the three pixels on the far side from the light with the three on the near side, and the difference is added to mid-grey.',
      'A slope that faces the light comes out lighter than mid-grey, a slope that faces away comes out darker, and a flat area of any colour stays mid-grey.',
      'The kernel is spread over a share of the image\'s long side, so the small preview shows the same relief as the full-size download. The full image is made in a background worker.',
    ],
    steps: [
      'Choose an image, drop it on the file box, or paste one with Ctrl+V.',
      'Pick Soft relief, Deep relief or Pressed in. Open Fine-tune to set the depth yourself.',
      'Press Show original to compare, then press Download.',
    ],
    tips: [
      'Logos, coins, text and buildings with clear edges give the cleanest relief.',
      'A noisy phone photo embosses its noise too. Blur it lightly with Blur Image first for a smoother surface.',
      'For relief in colour, save the result and lay it over the original in an editor with the Overlay blend mode.',
    ],
    faqs: [
      {
        q: 'Why is the result grey?',
        a: 'The relief is worked out from brightness alone, and everything that is not an edge becomes the same mid-grey. That is what an emboss filter does in photo editors too.',
      },
      {
        q: 'What is the difference between the presets?',
        a: 'Soft relief and Deep relief both light the picture from the top left; Deep relief is 2.5 times as deep and reaches twice as far. Pressed in lights it from the bottom right, which makes raised shapes look sunk into the surface.',
      },
      {
        q: 'Is my image uploaded?',
        a: 'No. It is changed inside this browser tab and saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'How an emboss filter turns brightness into relief',
    paragraphs: [
      'An emboss filter pretends the picture is a surface, with bright parts high and dark parts low, and lights it from one side. Where the surface rises towards the light it catches the light and turns pale. Where it falls away it sits in shadow and turns dark. Where it is flat, which is most of any picture, it is neither, and comes out mid-grey. The result looks like the picture was pressed into a sheet of metal or a piece of card.',
      'The maths is one small kernel. For light from the left, each pixel takes the three pixels to its right, subtracts the three pixels to its left, divides by three, and adds 128. Say a pixel sits on an edge with brightness 60 on its left and 120 on its right. The difference is 60, so the pixel becomes 128 plus 60, which is 188: a pale ridge. Turn the light round to the right and the same pixel becomes 128 minus 60, which is 68: a dark groove. Pressed in works the same way, with the light from the bottom right instead of the top left. Depth multiplies the difference, so Deep relief, at 250%, makes that ridge 128 plus 150, which is 278 and clips to white.',
      'The kernel reaches a share of the picture\'s long side rather than a fixed one pixel. Soft relief reaches 0.1%: four pixels on a 4,000 pixel photo and one pixel on the 800 pixel preview. Without that, the preview would show fine texture while the full-size photo showed only the faintest ridges, and the download would not look like what you chose.',
      'Emboss suits pictures with clear shapes. A logo becomes a stamped seal, a coin photo gains depth, and lettering looks carved. Busy photos give busy results, because every change in brightness becomes a ridge. Sensor noise in a dim phone photo turns into a sandpaper texture, which a light blur beforehand removes.',
      'The limits are plain. The output is grey, because relief is read from brightness and colour plays no part. Two areas of different colour but equal brightness meet without any ridge. The direction comes from the presets, from the top left or the bottom right. The download keeps JPEG, PNG and WebP, and anything else, such as HEIC, comes out as PNG. The largest image it takes is 24 megapixels, or 10,000 pixels on a side.',
    ],
  },
};

export default copy;
