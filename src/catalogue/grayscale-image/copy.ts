import type { ToolCopy } from '../types';

/** Grayscale Image: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Grayscale Image: Make a Photo Black and White Online | YappyKit',
  seoDescription:
    'Turn a photo black and white, or drain part of its colour, in your browser. The image never leaves your device, and JPEG, PNG and WebP stay in their format.',
  heroTitle: 'Make an Image Grayscale',
  heroNote:
    'Pick a photo and choose how much colour to remove. The grey is weighted the way the eye judges brightness, and the picture never leaves this browser tab.',
  content: {
    howItWorks: [
      'Each pixel becomes one grey: 21% of its red, 72% of its green and 7% of its blue. These are the Rec. 709 luma weights, the same ones the sRGB colour standard uses.',
      'The weights follow the eye. Green looks far brighter to us than blue at the same strength, so a plain average of the three would make blue skies too pale and green leaves too dark.',
      'The preview is a copy at most 800 pixels long, so it changes as soon as you pick a look. The download is made at full size in a background worker and saved in the same format as your file.',
    ],
    steps: [
      'Choose an image, drop it on the file box, or paste a screenshot with Ctrl+V.',
      'Pick Black and white, Muted colour or Faded. Open Fine-tune to set the strength yourself.',
      'Press Show original to compare, then press Download.',
    ],
    tips: [
      'Muted colour is a quick way to calm a busy photo behind text on a slide.',
      'A HEIC photo from an iPhone is saved as PNG, because browsers cannot write HEIC.',
      'If two colours turn into the same grey, the shapes between them disappear. Check the preview on charts and maps before you print them in black and white.',
    ],
    faqs: [
      {
        q: 'Why not just average red, green and blue?',
        a: 'Because the eye does not see them as equally bright. An average turns pure red and pure green into the same grey, 85. With the luma weights, red becomes 54 and green 182, which matches how light each one looks.',
      },
      {
        q: 'Is my photo uploaded?',
        a: 'No. The file is read, changed and saved inside this browser tab. Nothing is sent to a server, and the page works the same with the network switched off once it has loaded.',
      },
      {
        q: 'Will the file be smaller?',
        a: 'Sometimes a little, but do not count on it. The browser saves an ordinary colour file in which every pixel happens to be grey. To make it smaller, run it through Image Compress afterwards.',
      },
      {
        q: 'Can I get the colour back later?',
        a: 'Not from the grey file. Many colours share each grey, so the information is gone. Keep your original.',
      },
    ],
  },
  article: {
    heading: 'From a colour photo to grey, one pixel at a time',
    paragraphs: [
      'A grayscale image stores one brightness per pixel instead of three colours. The question is how to turn three numbers into one. Take a pixel of pure red, written as red 255, green 0 and blue 0. A simple average gives (255 + 0 + 0) / 3 = 85. A pure green pixel also averages to 85, and so does a pure blue one. In the average, a red rose on green leaves becomes a grey blob on a grey background of the same shade.',
      'The eye does not work like that. Green light looks much brighter to us than red light of the same strength, and blue looks darkest of all. The Rec. 709 standard, which sRGB screens follow, puts numbers on this: brightness is 0.2126 times red, plus 0.7152 times green, plus 0.0722 times blue. Pure red now becomes 255 x 0.2126 = 54, a dark grey. Pure green becomes 182, a light grey. Pure blue becomes 18, almost black. The rose stays dark against lighter leaves, which is what a black and white film would have shown.',
      'The lighter presets do not use a different formula. They move each pixel only part of the way to its grey. At Muted colour, 60% of the way, the red pixel ends at about 135, 33, 33: still red, but dusty. Faded moves 30% of the way. This is the same as lowering saturation in a photo editor, and it is useful when a photo sits behind text and should not compete with it.',
      'A few practical points help. Grey shows shape and light, so photos with strong contrast and clear light convert best. A portrait in flat, cloudy light can look dull in grey even though it looked fine in colour; a little extra contrast in an editor afterwards fixes that. Charts are the opposite case. A red line and a green line of similar brightness become the same grey, so check the preview before you print a chart on a black and white printer.',
      'There are honest limits. The tool changes colour only; it does not add contrast, grain or film looks. The result is saved as an ordinary colour file in which every pixel is grey, not as a single-channel grayscale file, so a print shop that asks for a true grayscale TIFF still needs its own conversion. A JPEG is saved again as JPEG at high quality, which loses a very small amount of detail. HEIC and other formats a browser cannot write come out as PNG. The largest image it takes is 24 megapixels, or 10,000 pixels on a side, because larger ones can run a phone browser out of memory.',
    ],
  },
};

export default copy;
