import type { ToolCopy } from '../types';

/** Batch Image Processor: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Batch Image Processor: Resize, Crop, Rotate, Convert | YappyKit',
  seoDescription:
    'Turn, crop, resize and convert up to 200 pictures in one go, with metadata removed, and download one ZIP. Everything runs in your browser.',
  heroTitle: 'Batch Image Processor',
  heroNote:
    'Choose a folder of pictures, set the few steps you need once, and get every picture back in one ZIP. Nothing is uploaded.',
  content: {
    howItWorks: [
      'Every picture goes through the same short pipeline in a fixed order: turn and flip first, then the crop, then the size, then the format. That is the order people think in, so a crop to 4:5 after a turn is 4:5 as you see the picture.',
      'All the steps for one picture become one drawing, so each picture is resampled once, however many steps you choose. The drawing happens in a background worker on your device, one picture at a time, so a large batch does not hold every photo in memory at once.',
      'Every picture is drawn again from its pixels, so camera details, GPS location and other metadata are left out of the new files. When there is more than one picture, they are packed into one ZIP.',
    ],
    steps: [
      'Choose your pictures, or paste them. You can add up to 200.',
      'Set a turn or flip, a crop ratio, a size and a format. Leave any step at its first choice to skip it.',
      'Read the summary: it tells you the sizes that will come out and how many pictures are enlarged or cropped.',
      'Press Process and download the ZIP, or the single picture.',
    ],
    tips: [
      '"Fit within" never enlarges a smaller picture unless you tick the box. Enlarging adds no detail, only file size.',
      '"Exact size" crops each picture to the shape of the size you ask for, then scales it. Nothing is stretched.',
      'Keep each format leaves JPEG as JPEG and PNG as PNG. An iPhone HEIC photo comes back as JPEG, because browsers cannot write HEIC.',
      'If a browser cannot write WebP, it writes PNG instead, and the file name says .png so it does not lie about what it holds.',
    ],
    faqs: [
      {
        q: 'Are my pictures uploaded anywhere?',
        a: 'No. They are read and drawn by your browser on your device, and the ZIP is written there too. No picture is sent to a server.',
      },
      {
        q: 'Why are the camera details gone from my photos?',
        a: 'Each picture is drawn again from its pixels and saved as a new file. A new file only holds what was drawn, so EXIF data such as the camera, the date and the GPS position is not carried over. That is often what you want before you share photos.',
      },
      {
        q: 'My photo was sideways in other apps but upright here. Why?',
        a: 'Many phones save the pixels sideways and add an orientation tag that tells viewers to turn them. The browser applies that tag when it opens the photo, so the tool starts from the picture as you see it, and the saved file is upright with no tag needed.',
      },
      {
        q: 'Does saving a JPEG again lose quality?',
        a: 'A little. Every JPEG save is lossy. The tool saves at 92% quality, which is hard to tell from the original by eye. If you need no loss at all, choose PNG, which is lossless but usually larger.',
      },
    ],
  },
  article: {
    heading: 'Preparing 120 holiday photos for a shared album in one pass',
    paragraphs: [
      'Picture a folder of 120 photos from a trip: 96 from a phone as HEIC files of 4032 by 3024 pixels, and 24 from a camera as JPEGs of 6000 by 4000. The shared album wants JPEG, nothing over 2000 pixels on the long side, and no location data in the files. Doing that one photo at a time in an editor is an afternoon. As one batch it is a few settings and one button.',
      'Choose all 120 photos. Leave the turn alone, because the phone photos already carry an orientation tag that the browser applies when it opens them. Under Resize, pick "Fit within a size" and Custom, and set width and height to 2000. Under Save as, pick JPEG. The summary then says what will come out: the phone photos at 2000 by 1500, the camera photos at 2000 by 1333. Both keep their own shape, because "Fit within" scales each picture to touch the box without cropping it.',
      'Now suppose the album shows square tiles and you want to choose the square yourself rather than leave it to the album. Set the crop to 1:1 and keep the centre. Each phone photo first becomes 3024 by 3024 and each camera photo 4000 by 4000, then both scale to 2000 by 2000. The summary now says that all 120 pictures lose some edge to the crop, so the numbers are clear before anything is drawn.',
      'Press Process. Each photo is opened, drawn once with all its steps, saved as JPEG at 92% quality and let go before the next one starts. At the end the 120 files go into one ZIP. The location, the camera model and the date taken are not in the new files, because a picture drawn again from its pixels carries none of the old file\'s metadata. If you need the date kept, this is the wrong tool; a metadata editor is the right one.',
      'There are limits. A picture over 8000 pixels on a side is refused rather than risk a blank result on a phone. An animated GIF comes out as its first frame only. Colour profiles are not kept, so a wide-gamut photo is saved in standard sRGB. JPEG output is lossy, and saving the same file through the tool many times will slowly soften it. And the batch stops at 200 pictures; a larger folder needs a second run.',
    ],
  },
};

export default copy;
