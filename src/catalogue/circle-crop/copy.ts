import type { ToolCopy } from '../types';

/** Circle Crop: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Circle Crop: Make a Round Profile Picture, Transparent Outside | YappyKit',
  seoDescription:
    'Crop a photo to a circle for a profile picture. Drag and zoom the circle onto the face, pick a size, and download a square PNG with a transparent outside.',
  heroTitle: 'Circle Crop',
  heroNote:
    'Place a circle on a photo, zoom to frame the face, and download a round profile picture as a square PNG with a transparent outside.',
  content: {
    howItWorks: [
      'Your browser shows the photo with a circle on top. You drag the circle, or move it with the arrow keys, and zoom to set how much of the photo it covers.',
      'At zoom 1 the circle is as wide as the photo\'s short side. At zoom 2 it is half that, and so on up to 8. The circle always stays inside the photo, so no blank area can creep into the picture.',
      'The cut is made from the full-size original in a background worker on your device. The result is a square picture with the circle filled and the four corners transparent. Nothing is uploaded.',
    ],
    steps: [
      'Choose a photo, or paste one with Ctrl+V.',
      'Drag the circle onto the face and set the zoom.',
      'Pick a size: full size, or 1024, 512, 400 or 256 pixels.',
      'Press Make the round picture and download the PNG.',
    ],
    tips: [
      'Leave a little space above the head. Most sites show the picture small, and a face that touches the edge looks cramped.',
      'Full size keeps every pixel the circle covers. Choose a fixed size when a site asks for one.',
      'If the result line warns that the picture will be enlarged, zoom out a little. A circle that covers more of the photo has more pixels to work with.',
      'Most sites crop a square picture to a circle themselves. A transparent outside still helps where the picture sits on a coloured background, such as a slide or an email signature.',
    ],
    faqs: [
      {
        q: 'Why is the download square if the picture is round?',
        a: 'Image files are always rectangles. The circle is drawn into a square and the four corners are left transparent, so on any page the picture looks round.',
      },
      {
        q: 'Why PNG and not JPEG?',
        a: 'JPEG cannot store transparent pixels, so the corners would come out white or black. PNG keeps them clear. A WebP photo stays WebP, which can also store transparency.',
      },
      {
        q: 'What size should a profile picture be?',
        a: 'Most sites ask for at least 400 by 400 pixels and shrink it to show it. 1024 by 1024 stays sharp on high-density screens. When in doubt, use full size or 1024 and let the site scale it down.',
      },
    ],
  },
  article: {
    heading: 'From a group photo to a profile picture, in one circle',
    paragraphs: [
      'The best photo of you is often not a portrait. Say it is a 4000 by 3000 picture from a friend\'s wedding, with you on the left of a group of five. Choose it, and the circle starts in the middle at zoom 1, 3000 pixels across, which takes in most of the group. Drag the circle onto your face. It moves in the photo\'s own pixels, so dragging across half of the preview moves it 2000 pixels in the real photo, however small the preview is on your phone.',
      'Then zoom. At zoom 4, the circle is 750 pixels across, about the size of a head and shoulders in a group shot like this. Nudge it with the arrow keys until there is a little space above your hair; each press moves it 1% of the short side, which is 30 pixels here, and Shift moves it 300. The result line now says the circle covers 750 by 750 pixels of the photo. That is the real detail you have, and it decides which sizes will stay sharp.',
      'Choose a size. Full size gives a 750 by 750 picture with every one of those pixels kept. 512 and 400 make it smaller, which is fine. 1024 would need more pixels than the circle covers, so the picture would be enlarged and look softer, and the result line says so before you press the button. Zoom out to about 2.9 and the circle covers just over 1024 pixels, enough for a sharp 1024 version.',
      'The download is a square PNG: your face in a circle, with the four corners transparent. On a site that crops to a circle itself, it looks the same as any other square photo. On a slide, a newsletter or an email signature with a coloured background, the transparent corners let the colour show through, which is the reason to cut the circle yourself. A plain square crop with white corners would show four white patches there.',
      'There are honest limits. The circle is a perfect circle; there is no oval or other shape. The photo can be up to 8000 pixels on a side. The circle can only be as large as the short side of the photo, so a very wide panorama gives a circle no taller than the panorama itself. The new file does not carry camera details or location from the original, and a JPEG becomes a PNG, which is usually a larger file than the photo it came from.',
    ],
  },
};

export default copy;
