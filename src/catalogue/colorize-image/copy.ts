import type { ToolCopy } from '../types';

/** Colorize Image: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Colorize Image: Tint a Photo With One Colour Online | YappyKit',
  seoDescription:
    'Tint a black and white or colour photo with one colour, keeping its light and shade, in your browser. A one-colour tint, not AI colourisation. Nothing is uploaded.',
  heroTitle: 'Tint an Image With One Colour',
  heroNote:
    'Wash a photo in one colour, such as warm brown or cyanotype blue, while every pixel keeps its brightness. This is a single-colour tint, not AI colourisation, and the photo never leaves this browser tab.',
  content: {
    howItWorks: [
      'Each pixel\'s brightness (luma) is worked out first, with the Rec. 709 weights. The pixel then takes on the tint colour at that same brightness.',
      'The tint shows fully where the pixel is as bright as the tint colour itself, and fades out towards pure black and pure white. So shadows stay black, highlights stay white, and nothing clips.',
      'Strength blends the tinted result with the original. The preview is a small copy; the download is made at full size in a background worker.',
    ],
    steps: [
      'Choose an image, drop it on the file box, or paste one with Ctrl+V.',
      'Pick Warm brown, Cyanotype blue, Rose or Light tint, or choose any colour under Tint colour.',
      'Press Show original to compare, then press Download. Open Fine-tune to change the strength.',
    ],
    tips: [
      'A mid-bright tint colour gives the richest result. A very dark or very light one leaves most of the photo near grey.',
      'Light tint keeps some of the original colour, which works well for a warm look on a colour portrait.',
      'To match a set of photos to a brand colour, use the same tint colour on all of them.',
    ],
    faqs: [
      {
        q: 'Will this bring back the real colours of an old black and white photo?',
        a: 'No. It tints the whole photo with one colour you choose. Guessing the real colours of skin, sky and clothes needs an AI model trained on millions of photos, and this tool does not use one.',
      },
      {
        q: 'Does the photo get lighter or darker?',
        a: 'No. Each pixel keeps its luma, the brightness the eye sees, so the light and shade of the picture stay as they were. Only the colour changes.',
      },
      {
        q: 'Is my photo uploaded?',
        a: 'No. It is read, changed and saved inside this browser tab. Nothing is sent to a server.',
      },
    ],
  },
  article: {
    heading: 'Tinting a photo with one colour, and what that is not',
    paragraphs: [
      'Toning is an old darkroom technique. A black and white print was soaked in a chemical bath that changed the colour of its silver: sepia and gold toners turned it brown, selenium made it purple-brown, and iron-based cyanotype prints were deep blue from the start. The picture kept its light and shade, but every tone of grey became a tone of one colour. This tool does the digital version of that, on any photo.',
      'First each pixel\'s brightness is measured as luma, using the Rec. 709 weights: 21% of the red, 72% of the green and 7% of the blue. Then the pixel takes on the tint colour at that same brightness. Where the pixel is exactly as bright as the tint, it becomes the tint. Towards black and towards white the colour fades out, so the deepest shadows stay black, the brightest highlights stay white, and nothing turns into a flat, clipped colour.',
      'With Warm brown, the tint is 176, 122, 70, which has a luma of about 130. A grey pixel of 130 becomes exactly 176, 122, 70. A lighter grey of 200 becomes 220, 197, 174, a cream, and a darker grey of 60 becomes 81, 56, 32, a deep brown. A red rooftop of 220, 60, 40, whose luma is about 93, becomes 126, 87, 50. Each result has the same luma as the pixel it came from, so the picture looks just as bright as before. Light tint uses the same brown at 40% strength, so a light grey of 200 only warms to 208, 199, 190.',
      'It is worth being clear about what this is not. Apps that "colourise" old photos use an AI model to guess that skin should be skin-coloured, the sky blue and the grass green. This tool does not guess anything. It applies one colour to the whole picture, the way a toning bath did. If you want blue sky and green grass, you need a different kind of tool; if you want a warm, consistent tone across a set of photos, this is the right one.',
      'The limits are simple. One colour is used for the whole picture, with no way to colour parts of it differently. A colour photo loses its own colours at full strength, because only its brightness is kept. A very dark or very light tint colour has little room to show, so most of the picture stays near grey. A transparent PNG keeps its transparency. JPEG is saved again at high quality, HEIC comes out as PNG, and the largest image the tool takes is 24 megapixels.',
    ],
  },
};

export default copy;
