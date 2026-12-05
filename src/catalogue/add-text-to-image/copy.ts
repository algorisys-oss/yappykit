import type { ToolCopy } from '../types';

/** Add Text to Image: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Add Text to Image: Type on a Photo, Drag to Place | YappyKit',
  seoDescription:
    'Type on a photo, drag the text where you want it, and pick its size, colour, font and an outline or shadow. Saves at full size. Nothing is uploaded.',
  heroTitle: 'Add Text to Image',
  heroNote:
    'Choose a picture, type your text, and drag it into place on the preview. Add more text boxes as you need, then save the picture at its own size.',
  content: {
    howItWorks: [
      'Each text box is drawn on the picture at the size you set, as a share of the picture height, so 8 percent looks the same on a phone photo and on a 4000-pixel one.',
      'An outline or a soft shadow keeps text readable on a busy photo. Its colour is chosen for you: black around light text, white around dark text.',
      'The preview is the same drawing as the download, made smaller. The saved picture keeps its own width and height, and nothing is uploaded.',
    ],
    steps: [
      'Choose, drop or paste a picture.',
      'Type your text, then drag it on the preview to place it.',
      'Set the size, colour, font and outline or shadow.',
      'Press Add a text box for more text, then press the download button.',
    ],
    tips: [
      'Use Move to for an exact top, middle or bottom placement; it also works from the keyboard.',
      'White text with an outline reads on almost any photo. Dark text with a shadow suits pale skies and paper.',
      'Press Enter in the text field to break a line where you want it. Long lines also wrap on their own at nine tenths of the picture width.',
    ],
    faqs: [
      {
        q: 'Which fonts can I use?',
        a: 'Sans serif, serif, a heavy poster face, a typewriter face and a handwriting face. Each is a list of fonts your system already has, so nothing is downloaded. A system without the first font in a list uses the next one, so the look can differ slightly between computers.',
      },
      {
        q: 'Does adding text lower the quality?',
        a: 'A PNG stays a lossless PNG. A JPEG is saved as a JPEG again at high quality, which changes the photo only very slightly. The picture is never resized.',
      },
      {
        q: 'How many text boxes can I add?',
        a: 'Up to ten. Click a box on the preview, or its button above the controls, to edit it.',
      },
      {
        q: 'Can I move text with the keyboard?',
        a: 'Yes, roughly. Move to places the chosen box at the top, middle or bottom, centred across the picture. Fine placement needs a drag.',
      },
    ],
  },
  article: {
    heading: 'Putting a sale headline and a date on a product photo',
    paragraphs: [
      'A shop owner has a product photo, 2000 by 1500 pixels, and wants two pieces of text on it: a big SALE across the top and the dates in smaller type at the bottom. Neither needs a design program.',
      'Choose the photo. The first text box appears in the middle. Type SALE, set the size to 16 percent, and choose the heavy poster font. The text is now 240 pixels tall, because 16 percent of 1500 is 240. Press Move to, Top, and the box sits against the top edge, centred. The outline is on by default: with white text it is black, and its width is a tenth of the text size, 24 pixels, so the word reads over the product as well as over the background.',
      'Press Add a text box. A second box appears lower down. Type 1 to 7 March, set the size to 5 percent, 75 pixels, choose Serif and switch the effect to Soft shadow. Drag it to the bottom right. The box will not go past the edge of the photo: as you drag, it stops where its last letter still shows.',
      'The note above the button says the result is 2000 by 1500 pixels, JPEG, with 2 text boxes. The photo came in as a JPEG, so it goes out as one, at high quality. A PNG would come out as a PNG, and a phone photo in HEIC comes out as a JPEG, because browsers cannot write HEIC.',
      'The limits are plain. Text is flat: no curves, gradients or rotation. Fonts are the ones your computer has, so a handwriting face may look different on another machine; the saved picture keeps what you saw. Once saved, the text is part of the pixels and cannot be edited again, so keep the original photo. Pictures up to 8000 pixels on a side are accepted.',
    ],
  },
};

export default copy;
