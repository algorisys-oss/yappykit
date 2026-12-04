import type { ToolCopy } from '../types';

/** Image Flipper: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Flip an Image: Mirror a Selfie or Turn It Upside Down | YappyKit',
  seoDescription:
    'Flip a photo left to right or upside down in your browser. The picture keeps its size and format, and it never leaves your device.',
  heroTitle: 'Image Flipper',
  heroNote:
    'Mirror a selfie so it looks the way you saw it, or flip a picture upside down. The size and format stay the same, and nothing is uploaded.',
  content: {
    howItWorks: [
      'Your browser opens the picture and draws it again with one axis reversed. A mirror swaps left and right. Upside down swaps top and bottom.',
      'The drawing happens in a background worker on your device, so a large photo does not freeze the page. The file is never sent anywhere.',
      'The result has the same width and height as the original. JPEG stays JPEG, PNG stays PNG and WebP stays WebP. A HEIC photo from an iPhone comes back as a JPEG, because browsers cannot write HEIC.',
    ],
    steps: [
      'Choose a picture, or paste one with Ctrl+V.',
      'Pick "Mirror a selfie" or "Flip upside down".',
      'Press the button and check the result.',
      'Download the flipped picture.',
    ],
    tips: [
      'Text that reads backwards in a photo is the sign of a mirrored picture. Mirror it once and the text reads normally again.',
      'Flipping upside down is not the same as turning a picture by 180 degrees. A flip swaps only top and bottom; a turn swaps left and right as well. Use Image Rotator to turn a picture.',
      'Flipping twice gives you the original picture back.',
      'Mirroring a portrait changes how a face looks to people who know it, because no face is perfectly even. Check the result before you post it.',
    ],
    faqs: [
      {
        q: 'Why does my selfie look the wrong way round?',
        a: 'The front camera preview works like a mirror, so you get used to that view while you take the photo. Many phones then save the picture the way other people see you, which is the reverse. Mirroring the saved photo gives you back the view from the preview.',
      },
      {
        q: 'Does flipping lose quality?',
        a: 'A PNG or WebP picture is flipped without any loss. A JPEG is saved again at high quality, which changes the pixels very slightly. You will not see the difference at normal size.',
      },
      {
        q: 'Is flipping upside down the same as rotating 180 degrees?',
        a: 'No. Upside down reverses top and bottom only, like a reflection in a lake. A 180 degree turn reverses both top and bottom and left and right. Text in a flipped picture reads backwards; text in a turned picture reads normally, upside down.',
      },
      {
        q: 'What happens to the photo information, such as the date and location?',
        a: 'It is not copied. The browser writes a new file with just the pixels, so camera details and location data are left out of the download.',
      },
    ],
  },
  article: {
    heading: 'Fixing a backwards selfie, one photo at a time',
    paragraphs: [
      'Take a selfie in front of a shop sign that says OPEN. On the screen, while you hold the phone, the sign reads NEPO, backwards, because the front camera preview behaves like a mirror. That is on purpose: when you lean left, your picture on the screen leans left too, the same as a bathroom mirror, and that makes framing easy. Then you press the button, open the photo, and the sign reads OPEN. Your face now looks slightly odd to you, because you are seeing it the way other people see it, not the way you see it in a mirror every morning.',
      'Phones disagree about which version to save. Some keep the unmirrored photo by default, and some keep the mirror image. Many have a setting with a name like "Mirror front camera". If you have a photo where the text is backwards or your parting is on the wrong side, this tool fixes it after the fact. Choose the photo, keep "Mirror a selfie" selected, and press Mirror it. A 3024 by 4032 photo comes back as a 3024 by 4032 photo, with left and right swapped and nothing else changed.',
      'Flipping upside down is the other job. A reflection in still water is a picture flipped top to bottom, and a page scanned the wrong way can come out the same. A picture that was turned round looks similar, so there is a quick test. Turn your phone or your head round and read any text in the picture. If it now reads normally, the picture was turned, and a 180 degree turn in Image Rotator fixes it. If it still reads backwards, the picture was flipped, and Flip upside down fixes it. The size does not change either way.',
      'The format stays the same where it can. A PNG screenshot comes back as a PNG with no loss at all, which matters for sharp text and flat colour. A JPEG photo is saved again as a JPEG at high quality. Each JPEG save changes the pixels a tiny amount, too little to see at normal size, but it is not a perfect copy. A HEIC photo from an iPhone comes back as a JPEG, because no browser can write HEIC files, and the page tells you so before you press the button.',
      'There are honest limits. This tool flips one picture at a time and does nothing else: it does not crop, resize or straighten. It works with pictures up to 8000 pixels on each side, because a larger canvas can run a phone browser out of memory. The new file does not carry the camera details or location from the original, which is often what you want before posting, but it means the date the photo was taken is not copied either. Animated GIFs come back as a still PNG of the first frame.',
    ],
  },
};

export default copy;
