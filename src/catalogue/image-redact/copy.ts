import type { ToolCopy } from '../types';

/** Image Redact: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Redact an Image: Black Out or Blur Faces, Addresses and Numbers | YappyKit',
  seoDescription:
    'Black out, pixelate or blur parts of a photo or screenshot, such as faces, addresses and card numbers, then download it. Done on your device, with no upload.',
  heroTitle: 'Redact an Image',
  heroNote:
    'Draw boxes over the parts of a picture nobody else should see, and download a copy with them covered. Solid black is the default because it is the only cover that leaves nothing behind. The image never leaves this device.',
  content: {
    howItWorks: [
      'Each box is stored as a share of the picture, so a box drawn on the small preview covers the same area of the full-size image. When you press Redact the image, the boxes are painted into the full-size pixels in a background worker, rounded outward so no line of the original is left along an edge.',
      'Solid black replaces every pixel in the box. Pixelate replaces each small block with its average colour. Blur mixes each pixel with its neighbours inside the box. Only solid black removes the information completely; the other two keep an average, which can sometimes be read back.',
      'The download is a new file encoded from the painted pixels. A PNG stays a PNG and any other format becomes a JPEG. The browser does not copy EXIF metadata into a file it encodes, so the camera details and any GPS location in the original are not in the result.',
    ],
    steps: [
      'Choose an image, drop it on the page, or paste a screenshot.',
      'Drag over each part to hide, or press Add a box and set its position in pixels. Arrow keys move the selected box, and Shift with an arrow resizes it.',
      'Leave Cover with on Solid black, unless the image is only for a casual post.',
      'Press Redact the image, check the result, and download it.',
    ],
    tips: [
      'Make each box a little larger than the text it covers. Tall letters and descenders often reach past the line you can see.',
      'Check the whole picture for repeats: a name in a chat screenshot often appears in the header, the message and a reply.',
      'Reflections, browser tabs and notification banners give away more than people expect. Look at the edges of a screenshot before you share it.',
      'Look at the downloaded copy, not the preview, before you send it. The download is the file other people will see.',
    ],
    faqs: [
      {
        q: 'Is my image uploaded?',
        a: 'No. The image is decoded, painted and encoded by JavaScript in this tab, and the painting runs in a background worker on your device. Nothing is sent to a server.',
      },
      {
        q: 'Is blurring or pixelating enough to hide a number?',
        a: 'Not reliably. Both keep an average of the original pixels. When the possible contents are limited, such as the digits of a card number, people have recovered them by pixelating every candidate the same way and comparing. Use Solid black for anything that must not be read.',
      },
      {
        q: 'Can someone remove the black box from the downloaded file?',
        a: 'No. The box is not a layer on top of the picture. The pixels underneath are replaced with black before the file is encoded, so the original values are not in the file at all.',
      },
      {
        q: 'Is the location removed from the photo?',
        a: 'Yes. The result is a new file encoded from the pixels only. EXIF metadata, including any GPS position, the camera model and the date, is not copied into it.',
      },
      {
        q: 'Can I place a box without dragging?',
        a: 'Yes. Press Add a box, then type its left edge, top edge, width and height in pixels. You can also select a box with the Tab key and move it with the arrow keys; Shift with an arrow resizes it, and Alt takes larger steps.',
      },
    ],
  },
  article: {
    heading: 'Sharing a bank screenshot without sharing the bank details',
    paragraphs: [
      'Say you need to send a screenshot of a payment confirmation to a landlord. The screenshot shows the amount and the date, which they need. It also shows your account number, your balance and the last four digits of your card, which they do not need. Paste the screenshot here and drag a box over each of those three things. The boxes show in black on the preview, and each one is listed below with its position in pixels.',
      'Keep Cover with on Solid black. Pixelate and blur look tidier, but they keep an average of what was underneath. A row of pixelated digits can be matched against every possible number pixelated the same way, and blurred text has been read back like that more than once. Solid black replaces the pixels, so there is nothing left to match. Use the other two only for things like a stranger’s face in a holiday photo, where nobody is going to try that hard.',
      'If a box is slightly off, select it with the Tab key and move it with the arrow keys, one hundredth of the image per press. Hold Shift to make it larger or smaller instead. For exact placement, type the numbers: a box at left 120, top 340, width 260 and height 40 covers exactly that area of the full-size image, whatever size the preview is on your screen.',
      'Press Redact the image and look at the result before you download it. A PNG screenshot stays a PNG, so the text that is left stays sharp. A photo is saved as a JPEG. In both cases the download is a new file made from the pixels alone, so the original’s EXIF metadata, including any GPS location, is not in it. That matters for photos taken on a phone, which often record where they were taken.',
      'The tool has limits. It covers only what you mark, so read the whole picture before you send it. It cannot find faces or numbers for you. Pixelate and blur are not safe for text or numbers. The output is re-encoded, so a JPEG loses a little quality each time it is saved. Images larger than 8,000 pixels on a side need to be made smaller first.',
    ],
  },
};

export default copy;
