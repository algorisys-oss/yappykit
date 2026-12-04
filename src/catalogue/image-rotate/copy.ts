import type { ToolCopy } from '../types';

/** Image Rotator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Rotate Images: Turn, Straighten or Fix Sideways Photos | YappyKit',
  seoDescription:
    'Rotate one photo or a batch by 90, 180 or any angle, straighten a tilted horizon, and fix photos that show sideways. Runs in your browser; nothing is uploaded.',
  heroTitle: 'Image Rotator',
  heroNote:
    'Turn pictures a quarter turn, upside down or by any angle, one at a time or a batch at once. The size of the result is shown before you download it.',
  content: {
    howItWorks: [
      'Your browser opens each picture and draws it again, turned, in a background worker on your device. No file is sent anywhere.',
      'A turn of 90, 180 or 270 degrees is exact: the width and height swap and no pixel is lost. A 4000 by 3000 photo turned right is 3000 by 4000.',
      'Any other angle leaves the picture tilted inside a rectangle. You choose to keep the whole picture, so the canvas grows and the corners are blank, or to crop to the largest rectangle with no blank corners. The page shows the size each choice gives.',
      'The browser applies a photo\'s orientation tag when it opens it, and the download is written upright with no tag. That is what fixes a photo that looks right on your phone but sideways somewhere else.',
    ],
    steps: [
      'Choose a picture, or several at once. You can also paste one with Ctrl+V.',
      'Pick a turn: right, left, upside down, any angle, or keep as shown.',
      'For an angle that is not a quarter turn, choose whether to keep the whole picture or crop the corners away.',
      'Check the size in the result line, then press the button and download. Several pictures come as one ZIP.',
    ],
    tips: [
      'To straighten a horizon, pick "Any angle" and try 1 or 2 degrees first. Negative angles turn left.',
      'Crop to fill keeps the shape of the original. A small angle costs only a little at the edges; at 45 degrees a square keeps about 71% of its width.',
      'If a photo already looks right here but sideways in another app, choose "Keep as shown". The download has the turn written into the pixels.',
      'Transparent corners need PNG or WebP. Choose white corners to keep a JPEG photo as a JPEG.',
    ],
    faqs: [
      {
        q: 'Why does my photo look upright on my phone but sideways on my computer?',
        a: 'Phone cameras often save the pixels the way the sensor holds them and add an orientation tag that says "turn this 90 degrees when you show it". Apps that read the tag show it upright; apps that ignore it show it sideways. Saving the photo here writes the pixels upright with no tag, so every app agrees.',
      },
      {
        q: 'Does rotating lose quality?',
        a: 'A quarter turn moves pixels without changing them. A PNG or WebP picture comes back identical in content; a JPEG is saved again at high quality, which changes the pixels very slightly. A turn by any other angle has to blend neighbouring pixels, so fine detail softens a little.',
      },
      {
        q: 'Can I rotate many photos at once?',
        a: 'Yes. Choose up to 50 pictures and the same turn is applied to all of them. The result line lists the size of each one, and the downloads come as one ZIP file, with a link for each picture as well.',
      },
      {
        q: 'Why is my straightened photo smaller?',
        a: 'With "Crop to fill", the result is the largest rectangle of the original shape that fits inside the turned picture, so there are no blank corners. Nothing is enlarged, so the result has fewer pixels. Choose "Keep the whole picture" to keep every pixel and accept blank corners instead.',
      },
    ],
  },
  article: {
    heading: 'Straightening a beach photo, and what the corners cost',
    paragraphs: [
      'Say you took a 4000 by 3000 photo of the sea, and the horizon slopes down to the right. Laid against a ruler, it drops about 70 pixels across the 4000 pixel width. That is a slope of about 1 degree. To level it, the picture has to turn 1 degree to the left, which is -1 in the angle box. Turn the phone in your hand and you can see the problem straight away: the picture is now tilted inside the frame, and each corner of the frame has a thin empty triangle.',
      'There are two honest ways to deal with those triangles. "Keep the whole picture" grows the canvas to fit the turned photo. At -1 degree, the 4000 by 3000 photo needs a canvas of 4052 by 3070, and the four triangles are left transparent or white. Nothing is lost, but the edges show. "Crop to fill" goes the other way. It keeps the largest rectangle of the same 4:3 shape that fits wholly inside the turned photo, which at -1 degree is 3909 by 2932. You lose a strip of 34 to 46 pixels around the edge, and the result looks like a level photo that was always level.',
      'The cost grows quickly with the angle. At 5 degrees the same photo cropped to fill is 3595 by 2696, and at 45 degrees a square keeps only about 71% of its width. That is why the result line states the exact size before you press the button: a big turn with "Crop to fill" can surprise you. A quarter turn has none of this. Turning 4000 by 3000 to the right gives exactly 3000 by 4000, with no blending and no blank corners, so the fit choice is not even shown.',
      'Sideways photos are a different problem with the same fix. Many phone cameras save the pixels the way the sensor sits and add an orientation tag, a note that says "turn this before you show it". Your phone reads the tag. Some web forms, older programs and print shops do not, and the photo appears on its side. When you choose such a photo, the page says that it carries the tag. Pick "Keep as shown", press the button, and the download has the turn written into the pixels, with no tag left to misread.',
      'There are limits worth knowing. Each picture can be up to 8000 pixels on a side, and up to 50 can be turned in one go; past that, a phone browser can run out of memory. The new files do not keep camera details or location, because the browser writes only the pixels. A JPEG is saved again, which changes its pixels very slightly, and a turn by an angle that is not a quarter turn softens fine detail a little. HEIC photos come back as JPEG, because browsers cannot write HEIC.',
    ],
  },
};

export default copy;
