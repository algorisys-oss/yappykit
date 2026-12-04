import type { ToolCopy } from '../types';

/** Sharpen Image: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Sharpen Image Online: Make a Soft Photo Crisper | YappyKit',
  seoDescription:
    'Sharpen a slightly soft photo in your browser with an unsharp mask, from gentle to strong. Nothing is uploaded, and JPEG, PNG and WebP keep their format.',
  heroTitle: 'Sharpen an Image',
  heroNote:
    'Make edges in a slightly soft photo crisper. Choose how strong, compare with the original, and download it full size. The photo stays in this browser tab.',
  content: {
    howItWorks: [
      'Sharpening here is an unsharp mask, the classic method. The tool makes a blurred copy, finds where the photo differs from it, which is at edges, and adds that difference back.',
      'Flat areas, such as a clear sky, do not differ from their blurred copy, so they stay as they were. Edges get a little darker on the dark side and lighter on the light side.',
      'The radius is a share of the image size, so the small preview and the full-size download look the same. The full-size work runs in a background worker.',
    ],
    steps: [
      'Choose an image, drop it on the file box, or paste one with Ctrl+V.',
      'Pick Gentle, Crisp or Strong. Open Fine-tune to set the strength yourself.',
      'Press Show original to compare, then press Download.',
    ],
    tips: [
      'Sharpen last: after resizing, not before. Shrinking a photo softens it again.',
      'Gentle suits faces. Strong suits text, product shots and buildings.',
      'If you see light outlines along dark edges, the setting is too strong. Step down a preset.',
    ],
    faqs: [
      {
        q: 'Can this fix a blurry or out-of-focus photo?',
        a: 'Only a slightly soft one. Sharpening makes existing edges stand out more. It cannot bring back detail the camera never recorded, so a badly out-of-focus or shaken photo stays blurry, with harder edges.',
      },
      {
        q: 'Why is it called an unsharp mask?',
        a: 'The name comes from the darkroom. Printers made a blurred, or unsharp, copy of a negative and printed through both together, which boosted edges. The digital method does the same thing with numbers.',
      },
      {
        q: 'Is my photo uploaded?',
        a: 'No. It is sharpened inside this browser tab and saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'What sharpening really does to an edge',
    paragraphs: [
      'No sharpening tool adds detail. What it does is raise contrast right at edges, which the eye reads as sharpness. The standard way to do that is the unsharp mask. Take the photo, make a blurred copy, and subtract the copy from the photo. The difference is close to zero in flat areas and large at edges. Add some of that difference back to the photo and the edges stand out, while flat areas stay exactly as they were.',
      'A worked example makes it concrete. Picture a row of pixels that steps from a grey of 100 to a lighter grey of 200. With a blur radius of 1 pixel, the blurred copy at the last dark pixel is about 130, because it has picked up some of the light side. The difference is 100 minus 130, or minus 30. With a strength of 100%, the pixel becomes 100 plus (minus 30), which is 70. On the light side, the first light pixel becomes 230. The step from 100 to 200 is now a step from 70 to 230, and the edge looks crisper.',
      'The same example shows the main risk. Those darker and lighter bands next to an edge are halos. At low strength they are invisible and the photo just looks clean. At high strength they become visible outlines, especially around dark objects against a bright sky. Noise is the other risk: grain in a dark photo is made of tiny edges, and sharpening makes it stronger too. That is why Gentle is the safe choice for faces and night photos, and Strong is meant for text, products and architecture.',
      'The radius is set as a share of the long side of the image rather than in pixels. The preview is a small copy of your photo, and a radius in pixels would look far stronger there than in the full-size download. With a share, what you see in the preview is what the download looks like at the same viewing size.',
      'The limits are real. Sharpening cannot repair a photo that is out of focus or shaken: those lose detail that no filter can recover. It also cannot remove JPEG blocks; it makes them more visible. The download keeps its format, and a JPEG is compressed again at high quality. HEIC and other formats a browser cannot write come out as PNG. The largest image it takes is 24 megapixels, or 10,000 pixels on a side.',
    ],
  },
};

export default copy;
