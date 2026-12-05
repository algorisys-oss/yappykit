import type { ToolCopy } from '../types';

/** Rotate, Flip and Crop (Batch): the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Rotate, Flip and Crop Many Images at Once | YappyKit',
  seoDescription:
    'Turn pictures 90, 180 or 270 degrees, mirror or flip them, and crop to a ratio, for a whole folder at once. One ZIP out, and nothing is uploaded.',
  heroTitle: 'Rotate, Flip and Crop (Batch)',
  heroNote:
    'Fix a folder of sideways scans or mirrored selfies in one go, and crop them to the same shape if you want. Nothing is uploaded.',
  content: {
    howItWorks: [
      'Each picture is first stood upright the way your phone shows it: if the camera stored it sideways with an orientation tag, the browser applies the tag when it opens the file. The turn you choose starts from there.',
      'Then the mirror and the flip are applied to the picture as it now stands, and then the crop. All of it is one drawing per picture, so the pixels are moved once. Quarter turns are exact: no pixel is lost or invented.',
      'The work runs in a background worker on your device, one picture at a time. Several pictures come back as one ZIP, each with its metadata removed.',
    ],
    steps: [
      'Choose your pictures, or paste them. You can add up to 200.',
      'Pick a turn (right, left or upside down), and tick Mirror or Flip if you need them.',
      'Optionally crop every picture to a ratio, and pick which part to keep.',
      'Press Transform and download the ZIP, or the single picture.',
    ],
    tips: [
      'A turn right and a turn left are not the same as a mirror. A mirror swaps left and right; a turn keeps text readable.',
      'Upside down (180 degrees) is a turn, not a flip. A flip makes text read upside down and backwards; a turn keeps it as text that is simply upside down.',
      'Scans fed into a scanner the wrong way usually need "Upside down".',
      'For any angle that is not a quarter turn, such as straightening a horizon, use Image Rotator.',
    ],
    faqs: [
      {
        q: 'Why do some photos already look upright before I turn them?',
        a: 'Phones often save the pixels sideways and add an orientation tag. The browser applies the tag when it opens the photo, so you see it upright. The saved file has the pixels upright and needs no tag, so it looks right in every app.',
      },
      {
        q: 'Is a quarter turn lossless?',
        a: 'The pixels are moved exactly, with none lost or blended. A JPEG is still saved again at 92% quality, which is a small loss. If you need no loss at all, start from PNG files, which stay PNG.',
      },
      {
        q: 'In what order are the steps done?',
        a: 'The turn first, then the mirror and the flip, then the crop. So a 4:5 crop after turning a landscape photo right gives a portrait 4:5 picture, the shape you see.',
      },
      {
        q: 'Can I turn each picture by a different amount?',
        a: 'No, one setting applies to the whole batch. Put the pictures that need the same turn together, and run each group as its own batch.',
      },
    ],
  },
  article: {
    heading: 'Fixing 30 scanned receipts that went through the feeder the wrong way',
    paragraphs: [
      'Someone scans 30 paper receipts for an expense claim. The scanner\'s feeder takes them upside down, so every page comes out at 2480 by 3508 pixels with the text upside down. The expense system takes JPEG or PNG, but a reviewer will reject a claim they have to read with their head tilted.',
      'Choose all 30 scans and pick "Upside down". The size stays at 2480 by 3508, because a half turn swaps nothing. If the scanner had fed them sideways instead, "Turn right" or "Turn left" would give 3508 by 2480 wide pages, and the summary would show that size before anything is drawn.',
      'Now suppose the receipts are narrow strips on an A4 page, with a lot of white space at the bottom. Add a crop of 2:3 and keep the top. The largest 2:3 area in a 2480 by 3508 page keeps the full width and a height of 2480 times 3 divided by 2, which is 3720. That is taller than the page, so the height is kept instead: 3508 tall and 2339 wide. For short receipts a 1:1 crop of the top, 2480 by 2480, takes off more of the empty paper.',
      'Press Transform. Each scan is turned, cropped and saved as one drawing in a background worker. The 30 files come back in one ZIP with names like receipt-07-transformed.jpg. They carry no metadata, which also removes the scanner\'s model and the date it stamped into the original files.',
      'There are limits. Only quarter turns are offered here; to straighten a photo by 3 degrees, use Image Rotator, which keeps or crops the corners. The same settings apply to every picture in a batch. Pictures over 8000 pixels on a side are refused, colour profiles are not kept, and a batch holds at most 200 pictures. JPEG scans are saved again at 92% quality; PNG scans stay PNG and lose nothing.',
    ],
  },
};

export default copy;
