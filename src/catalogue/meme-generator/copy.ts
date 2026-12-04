import type { ToolCopy } from '../types';

/** Meme Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Meme Generator: Add Top and Bottom Text to Your Own Image | YappyKit',
  seoDescription:
    'Make a meme from your own picture: classic white top and bottom text with a black outline, sized to fit automatically. Download it as a JPEG. No upload.',
  heroTitle: 'Meme Generator',
  heroNote:
    'Choose a picture, type the top and bottom text, and download the meme. The text is sized to fit by itself. Your picture is used on this device and never uploaded.',
  content: {
    howItWorks: [
      'The picture is drawn on a canvas at the size it will be saved, up to 2,000 pixels on its longest side. The preview you see is that canvas, so the download looks exactly the same.',
      'Each caption starts at one eighth of the picture’s height and shrinks until it fits 92% of the width. A long caption first wraps onto a second line, because two large lines read better than one small one. Lines you break yourself with Enter are kept.',
      'The text is white with a black outline, in Impact where your system has it. No web font is downloaded. Windows and macOS include Impact; Android and most Linux systems do not, and there the text falls back to a heavy sans-serif such as Arial Black, or the system’s default sans-serif.',
    ],
    steps: [
      'Choose a picture, drop it on the page, or paste one.',
      'Type the top text and the bottom text. Either can be left empty.',
      'Leave Capital letters on for the classic look, or turn it off.',
      'Press Download the meme to save it as a JPEG.',
    ],
    tips: [
      'Short captions are bigger and easier to read on a phone. If the text shrinks a lot, cut a few words.',
      'Pictures with a calm area at the top and bottom work best, since the text covers those parts.',
      'Press Enter in a caption box to choose exactly where a line breaks.',
      'Use pictures you took yourself or have the right to share. A meme made from someone else’s photo is still their photo.',
    ],
    faqs: [
      {
        q: 'Is my picture uploaded?',
        a: 'No. The picture is decoded and the text is drawn on a canvas in this tab. The meme is saved straight to your device. Nothing is sent to a server.',
      },
      {
        q: 'Why does my meme not use Impact?',
        a: 'The page uses the fonts already on your device and loads none from the web. Windows and macOS have Impact. Android, ChromeOS and most Linux systems do not, so the text uses the next heavy sans-serif font your system has.',
      },
      {
        q: 'Can I put text anywhere on the picture, or change its colour?',
        a: 'No. This tool does the classic meme layout only: white outlined text at the top and the bottom. For a watermark or a caption placed elsewhere, use the watermark tool.',
      },
      {
        q: 'How large is the saved meme?',
        a: 'The same size as your picture, up to 2,000 pixels on the longest side. Larger pictures are scaled down to that, because chat apps and social networks shrink them anyway. The size is shown under the preview.',
      },
      {
        q: 'Is there a watermark?',
        a: 'No. The download contains only your picture and your text.',
      },
    ],
  },
  article: {
    heading: 'How the text finds its size',
    paragraphs: [
      'Say you choose a photo of your cat, 1,600 by 1,200 pixels, and type "WHEN THE FOOD BOWL IS HALF EMPTY" as the top text. The page starts at the largest size it allows, one eighth of the height, which is 150 pixels. At that size the line is far wider than the picture, so the text first wraps onto two lines. If two lines still do not fit, the size drops a pixel at a time until both lines fit 92% of the width. Here that lands near 90 pixels.',
      'For the bottom text, type "IS IT EVEN FOOD". It is short, so it stays on one line and can be larger than the top text. Each caption is sized on its own, as in most memes, so a short punchline is not shrunk to match a long setup. If you want a line break in a particular place, press Enter in the box, and the page keeps it.',
      'The outline is about an eighth of the text size, drawn with rounded joins so the corners of letters like M and W do not spike. White text with a black edge reads on both a dark and a light photo, which is why the style has lasted. Capital letters are on by default because Impact in capitals is the look people recognise. Switch them off if your joke depends on lower case.',
      'Press Download the meme and the canvas is saved as a JPEG. A 1,600 by 1,200 photo stays that size. A 4,000 by 3,000 photo from a phone is saved at 2,000 by 1,500, which is still more than any chat app shows. The file name is the photo’s name followed by -meme, so the original is never overwritten.',
      'The tool has limits. It does the classic top and bottom layout only, with no free placement, colours or other fonts. It cannot load Impact where your device lacks it, so on Android or Linux the font looks different. It does not offer a library of famous meme pictures; bring your own picture, and use pictures you have the right to share. Very long captions on a small picture stop at a minimum size and wrap onto more lines.',
    ],
  },
};

export default copy;
