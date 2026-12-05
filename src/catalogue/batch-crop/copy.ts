import type { ToolCopy } from '../types';

/** Batch Crop: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Batch Crop Images to 1:1, 4:5 or 16:9 at Once | YappyKit',
  seoDescription:
    'Crop many pictures to the same ratio at once: square, 4:5, 16:9 and more, around the centre or any edge. Download one ZIP. Nothing is uploaded.',
  heroTitle: 'Batch Crop to Ratio',
  heroNote:
    'Give a whole folder of pictures the same shape. Choose a ratio and which part to keep, and every picture is cropped the same way. Nothing is uploaded.',
  content: {
    howItWorks: [
      'For each picture the tool finds the largest area of the chosen ratio that fits inside it. Only one side is trimmed, so as much of the picture as possible is kept.',
      'The nine buttons choose where that area sits: the centre, an edge or a corner. A 1:1 crop of a wide photo with "left" kept takes the left-hand square; with "centre" it takes the middle one.',
      'Nothing is scaled, so the result keeps the full detail of the part you keep. The cropping runs in a background worker on your device, and several pictures come back as one ZIP.',
    ],
    steps: [
      'Choose your pictures, or paste them. You can add up to 200.',
      'Pick the ratio: 1:1 square, 4:5 portrait post, 16:9 widescreen and others.',
      'Pick which part to keep in the grid of nine buttons.',
      'Press Crop and download the ZIP, or the single picture.',
    ],
    tips: [
      '4:5 is the tallest shape most social feeds show in full; 1:1 is the safe choice for any grid.',
      'For portraits taken in landscape, keep the top so heads are not cut off.',
      'The summary lists the sizes that will come out before you press the button.',
      'To also make every result the same pixel size, use Batch Resize with Exact size, which crops and scales in one step.',
    ],
    faqs: [
      {
        q: 'Why does each picture come out a different size?',
        a: 'Because each one keeps as many of its own pixels as the ratio allows. A 4000 by 3000 photo cropped to 1:1 is 3000 by 3000; a 1200 by 800 one is 800 by 800. Both are square. Use Batch Resize if you also need one pixel size.',
      },
      {
        q: 'Can it find the subject and crop around it?',
        a: 'No. There is no subject detection here. You choose the part to keep, and the same choice applies to every picture. Pictures that need different crops are better done one at a time in Image Crop.',
      },
      {
        q: 'Is quality lost?',
        a: 'Nothing is scaled, so detail is kept. A JPEG is saved again at 92% quality, which is a small, usually invisible loss; a PNG loses nothing.',
      },
      {
        q: 'Is my photos\' metadata kept?',
        a: 'No. Each picture is drawn again from its pixels, so EXIF data such as the GPS position and camera model is not in the new files.',
      },
    ],
  },
  article: {
    heading: 'Cropping a season of team photos to 4:5 for a social feed',
    paragraphs: [
      'A sports club has 60 match photos to post. Most are landscape, 6000 by 4000 pixels from a camera; a few are portrait phone shots of 3024 by 4032. The feed shows 4:5 portrait images in full and crops anything wider in its own way, which often cuts players in half. Cropping all 60 by hand means 60 trips through an editor.',
      'Choose all 60 photos and pick "4:5 Portrait post". For the landscape photos, the largest 4:5 area keeps the full height of 4000 pixels and a width of 4000 times 4 divided by 5, which is 3200. So each comes out at 3200 by 4000, losing 1400 pixels from each side if the centre is kept. The portrait phone shots keep their full width of 3024 and a height of 3780, losing a thin strip of 252 pixels.',
      'Then choose which part to keep. Most action sits in the middle of a frame, so the centre is right for the bulk of the photos. If the club also has 10 team line-ups where people stand along the left of the frame, run those as a second batch with "left" chosen. The summary under the settings shows the sizes and how many pictures lose some edge, before anything is drawn.',
      'Press Crop. Each photo is cut and saved without scaling, so a player\'s face has exactly the detail the camera captured. JPEGs are saved again at 92% quality. The 60 files come back in one ZIP with names like match-12-cropped.jpg, so they sort the same way as the originals.',
      'The limits are simple. The crop is the same for every picture in a batch; the tool cannot see where the people are. Pictures over 8000 pixels on a side are refused. Colour profiles are not kept, metadata is removed, and a batch holds at most 200 pictures. For one picture that needs a hand-drawn crop, Image Crop is the better tool.',
    ],
  },
};

export default copy;
