import type { ToolCopy } from '../types';

/** Solarize Image: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Solarize Image: The Sabattier Darkroom Effect Online | YappyKit',
  seoDescription:
    'Solarize a photo in your browser: the bright tones fold back to dark, as in the Sabattier darkroom effect. The image never leaves your device.',
  heroTitle: 'Solarize an Image',
  heroNote:
    'Turn the bright tones of a photo upside down while the dark tones stay, for the strange, glowing look of a solarized print. The photo never leaves this browser tab.',
  content: {
    howItWorks: [
      'Each red, green and blue value is compared with a fold-over level. A value above it is turned upside down: 200 becomes 55, 255 becomes 0. A value at or below it stays as it was.',
      'Because each channel is checked on its own, a colour can cross the level in one channel and not the others. That is where the odd, bright edge colours come from.',
      'The preview is a copy at most 800 pixels long, so it changes as soon as you pick a look. The download is made at full size in a background worker.',
    ],
    steps: [
      'Choose an image, drop it on the file box, or paste one with Ctrl+V.',
      'Pick Sabattier, Highlights only or Deep fold. Open Fine-tune to set the fold-over level yourself.',
      'Press Show original to compare, then press Download. JPEG stays JPEG, PNG stays PNG.',
    ],
    tips: [
      'Solarizing works best on photos with strong light and clear shapes: a face lit from one side, a building against the sky.',
      'Try it on a black and white photo first. Made grey with Grayscale Image, the effect is closest to the darkroom original.',
      'A solarized photo is darker overall, because nothing can end up brighter than the fold-over level. Lift it afterwards with Gamma Correction if it looks muddy.',
    ],
    faqs: [
      {
        q: 'What is the Sabattier effect?',
        a: 'It is what happens when a photo is briefly exposed to light while it is still developing. Areas that were already dark stay dark, and areas that were light turn partly dark too. Photographers such as Man Ray used it on purpose in the 1930s.',
      },
      {
        q: 'Is this the same as inverting the image?',
        a: 'No. Invert turns every value upside down. Solarize turns over only the values above the level, so the shadows stay as they were and only the light tones flip. At a level of 0 it is the same as a full invert.',
      },
      {
        q: 'Is my photo uploaded?',
        a: 'No. It is read, changed and saved inside this browser tab. Nothing is sent to a server.',
      },
    ],
  },
  article: {
    heading: 'Solarization: from a darkroom accident to a one-click effect',
    paragraphs: [
      'Solarization started as a problem. Nineteenth-century photographers noticed that a hugely overexposed part of a plate, such as the sun in a landscape, could come out dark instead of bright. In 1862 Armand Sabattier described a related effect: if a print or plate is flashed with light half way through developing, its tones partly reverse. Strictly, the darkroom version is called the Sabattier effect, but most people call both solarization. Man Ray and Lee Miller made it famous in the 1930s, with portraits that glow along their edges.',
      'The digital version is a simple rule applied to every channel of every pixel. Pick a fold-over level. Any value above it is turned upside down by subtracting it from 255, and any value at or below it is left alone. With the Sabattier preset the level is 128, half way. A shadow at 60 stays at 60. A mid tone at 128 stays at 128. A bright sky at 220 becomes 35, and pure white becomes pure black.',
      'That rule has a visible side effect: nothing in the result can be brighter than the fold-over level. The brightest point of the picture is now the old mid tone, so a solarized photo is darker and flatter than the original. Highlights only, at 192, keeps more of the photo as it was and folds over only the brightest parts, such as a sky or a white shirt. Deep fold, at 64, turns over almost everything, so the picture looks close to a negative with its shadows kept.',
      'Colour photos behave differently from black and white ones. The level is checked on red, green and blue separately, so a skin tone of 230, 180, 150 becomes 25, 75, 105, a dark blue. Where a colour crosses the level in one channel but not in another, the edges pick up strong, unexpected hues. Some people want that look. For the classic silver print look, make the photo grey first with Grayscale Image and then solarize it.',
      'The limits are plain. This is a fixed tone rule, not a simulation of film chemistry, so it does not add the thin light lines (Mackie lines) that a real Sabattier print shows along edges. Transparency in a PNG is kept as it was. A JPEG is saved again as JPEG at high quality, which loses a tiny amount of detail. HEIC and other formats a browser cannot write come out as PNG, and the largest image the tool takes is 24 megapixels.',
    ],
  },
};

export default copy;
