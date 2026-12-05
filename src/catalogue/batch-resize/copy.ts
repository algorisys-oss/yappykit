import type { ToolCopy } from '../types';

/** Batch Resize: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Batch Resize Images: Many Photos at Once, No Upload | YappyKit',
  seoDescription:
    'Resize up to 200 photos at once: fit within a size, an exact size or a percentage. Smaller pictures are never enlarged unless you ask. One ZIP out.',
  heroTitle: 'Batch Resize',
  heroNote:
    'Make a whole folder of pictures the size you need in one go. Pick a size, check what comes out, and download one ZIP. Nothing is uploaded.',
  content: {
    howItWorks: [
      '"Fit within a size" scales each picture so its longer side touches the limit and keeps its shape. A picture that is already smaller keeps its size, unless you tick "Also enlarge smaller pictures".',
      '"Exact size" gives every picture the same width and height. A picture of a different shape is first cropped to that shape, around the part you choose, and then scaled, so nothing is stretched.',
      '"Percentage" scales every picture by the same amount, so a 4000 pixel photo at 25% becomes 1000 pixels. Each picture is drawn in a background worker on your device and the results are packed into one ZIP.',
    ],
    steps: [
      'Choose your pictures, or paste them. You can add up to 200.',
      'Pick Fit within a size, Exact size or Percentage, and set the size.',
      'Read the summary: it lists the sizes that will come out and how many pictures keep their size.',
      'Press Resize and download the ZIP, or the single picture.',
    ],
    tips: [
      'For a website, "Web (1920 px)" keeps photos sharp on a large screen and cuts a 12 megapixel phone photo to about a third of its pixels.',
      'For email, "Email (1280 px)" is plenty for viewing on a phone or laptop and keeps attachments small.',
      'Use Exact size for slots that must match, such as product tiles or avatars, and pick which part to keep when the shape differs.',
      'Each file keeps its format: JPEG stays JPEG and PNG stays PNG. HEIC photos come back as JPEG.',
    ],
    faqs: [
      {
        q: 'Will my small pictures be blown up?',
        a: 'Not with "Fit within a size", unless you tick the enlarge box. With "Exact size" every picture comes out at the size you ask for, so a smaller one is enlarged, and the summary tells you how many before you press the button.',
      },
      {
        q: 'Does "Exact size" squash my photos?',
        a: 'No. It crops each photo to the shape of the size first, then scales it. A 4000 by 3000 photo asked to be 1080 by 1080 loses a strip from each side, and the nine buttons let you keep the left, the right or the centre.',
      },
      {
        q: 'Does resizing make the file smaller?',
        a: 'Usually, because fewer pixels need fewer bytes. A JPEG is saved again at 92% quality. A PNG has no quality setting, so its size depends only on the pixels.',
      },
      {
        q: 'Is the metadata kept?',
        a: 'No. Every picture is drawn again from its pixels, so EXIF details such as the camera and GPS location are not in the new files.',
      },
    ],
  },
  article: {
    heading: 'Shrinking a folder of product photos to what a shop page needs',
    paragraphs: [
      'A small shop has 40 product photos straight from a camera, each 6000 by 4000 pixels and about 8 MB. The shop builder accepts uploads of up to 2 MB and shows images no wider than 1600 pixels. Uploading the originals is slow and wastes the visitor\'s data, because the browser throws away most of those pixels when it draws a 1600 pixel image.',
      'Choose all 40 photos, pick "Fit within a size" and choose Custom. Set the width to 1600 and leave the height at 0, which means any height. The summary says every picture comes out at 1600 by 1067: 6000 scaled down to 1600 is a factor of 3.75, and 4000 divided by 3.75 is 1066.7, which rounds to 1067. The shape is the same as the original, so nothing is cropped.',
      'Press Resize. Each photo is drawn once at the new size with high-quality smoothing and saved as JPEG at 92% quality. A 1600 by 1067 product photo on a plain background typically lands between 150 and 400 KB, well under the 2 MB limit. If a few photos are still too large, run them through the Image Compressor, which takes a file size as its target.',
      'Now suppose the shop grid shows square tiles of 800 by 800. Switch to "Exact size" and type 800 and 800. Each 6000 by 4000 photo is first cut to the 4000 by 4000 square in the middle, then scaled. If the products sit to one side of the frame, choose the matching button in the grid of nine. The summary says that all 40 pictures lose some edge to the crop.',
      'Some limits are worth knowing. Pictures over 8000 pixels on a side are refused, because a phone browser can fail to draw them and give a blank result. Colour profiles are not kept, so wide-gamut photos are saved in sRGB. An animated GIF comes out as its first frame. And a batch holds 200 pictures at most; a larger folder needs more than one run.',
    ],
  },
};

export default copy;
