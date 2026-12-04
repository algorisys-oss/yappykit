import type { ToolCopy } from '../types';

/** Sepia Filter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Sepia Filter: Give a Photo an Old Brown Tone Online | YappyKit',
  seoDescription:
    'Add a warm sepia tone to a photo in your browser, from a light tint to a full old-print look. The image stays on your device and keeps its format.',
  heroTitle: 'Sepia Filter',
  heroNote:
    'Give a photo the warm brown tone of an old print. Choose how strong, see it at once, and download it full size. The photo never leaves this browser tab.',
  content: {
    howItWorks: [
      'Sepia here is the same colour matrix CSS uses for its sepia() filter. Each new channel is a fixed mix of the old red, green and blue, which pulls every colour towards brown.',
      'A lighter strength blends that matrix with "no change", so Warm tint keeps most of the original colour and Full sepia keeps none of it.',
      'The preview is a copy no more than 800 pixels long, so it updates as soon as you click. The download is made at full size in a background worker.',
    ],
    steps: [
      'Choose an image, drop it on the file box, or paste one with Ctrl+V.',
      'Pick Warm tint, Old photo or Full sepia. Open Fine-tune for any strength in between.',
      'Press Show original to compare, then press Download. JPEG stays JPEG, PNG stays PNG.',
    ],
    tips: [
      'Sepia works best on photos with clear light and shade. A flat, grey-sky photo turns into a flat brown one.',
      'For a printed invitation, Warm tint often looks better than Full sepia: skin keeps a little colour.',
      'Pure white turns cream, not white. If you need white borders, add them after toning.',
    ],
    faqs: [
      {
        q: 'What exactly does the sepia filter do to a pixel?',
        a: 'New red = 0.393 red + 0.769 green + 0.189 blue. New green = 0.349 red + 0.686 green + 0.168 blue. New blue = 0.272 red + 0.534 green + 0.131 blue. Values above 255 are cut to 255. A mid grey of 100, 100, 100 becomes 135, 120, 94.',
      },
      {
        q: 'Is the photo uploaded anywhere?',
        a: 'No. It is decoded, toned and saved inside this browser tab. Nothing is sent to a server.',
      },
      {
        q: 'Does it add scratches, grain or a dark edge?',
        a: 'No. It changes colour only. Real old prints also have grain and fading, and this tool does not imitate those.',
      },
    ],
  },
  article: {
    heading: 'Why old photos are brown, and how the filter copies the look',
    paragraphs: [
      'Sepia is named after the cuttlefish, whose ink was once used as a brown pigment. In photography the word means something else: a toning bath that turned the silver in a black and white print into silver sulphide. The print became brown and, as a bonus, lasted much longer. That is why so many photos from around 1900 are brown rather than grey. The brown was a chemical change, not a choice of filter.',
      'A digital sepia filter copies only the colour. The usual version is a matrix of nine numbers, published by Microsoft and later written into the W3C Filter Effects standard for CSS. New red is 0.393 times red, plus 0.769 times green, plus 0.189 times blue. Green and blue use smaller numbers, so every pixel ends up with more red than green and more green than blue. That ordering is what brown is.',
      'A worked example shows the effect. A mid grey pixel, 100, 100, 100, becomes 135, 120, 94: a warm light brown. Pure white, 255, 255, 255, would become 345, 307, 239, so red and green are cut to 255 and the result is 255, 255, 239, a cream colour. That is why skies and paper turn cream rather than staying white. A strong blue such as 30, 60, 200 becomes 96, 85, 66, a dull brown, because the matrix ignores most of the blue.',
      'The weaker presets blend the matrix with doing nothing, the same way the CSS sepia() function does at less than 100%. Old photo, at 75%, moves each pixel three quarters of the way to its sepia colour. Warm tint, at 35%, keeps most of the original colour and only warms it. For portraits, a lighter setting often looks more natural, because skin keeps a hint of its own colour.',
      'The limits are worth stating. This is a colour change only: no grain, scratches, fading or dark corners. The result is saved in the format you gave it, and a JPEG is compressed again at high quality, which loses a tiny amount of detail. HEIC and other formats a browser cannot write are saved as PNG. Images over 24 megapixels, or wider than 10,000 pixels, are refused, because a phone browser can run out of memory on them. Shrink them first with Image Resize.',
    ],
  },
};

export default copy;
