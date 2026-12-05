import type { ToolCopy } from '../types';

/** Add Caption: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Add Caption to Image: Text Band Above or Below a Photo | YappyKit',
  seoDescription:
    'Add a caption band above or below a picture, or over its bottom edge. The text wraps and is sized to the picture. Saves in your browser; nothing is uploaded.',
  heroTitle: 'Add Caption',
  heroNote:
    'Choose a picture and type a caption. It goes in a band below the picture, above it, or over its bottom edge, wrapped and sized to fit.',
  content: {
    howItWorks: [
      'The text size is a share of the picture width: a 36th for small, a 24th for medium and a 16th for large, and never under 12 pixels. A caption then looks the same size on any picture.',
      'Long captions wrap onto more lines and the band grows to hold them. The text is not shrunk to squeeze in.',
      'Below or above, the picture gets taller by the band and nothing in it is covered. Over the bottom edge, the band sits on the picture at 65 percent opacity and the size stays the same.',
    ],
    steps: [
      'Choose, drop or paste a picture.',
      'Type the caption. Press Enter to start a new line where you want one.',
      'Pick where it goes, the text size, the font and the colours.',
      'Check the preview and the size, then press the download button.',
    ],
    tips: [
      'Below the picture with a white band reads like a printed photo caption. Over the bottom edge with a dark band reads like a TV lower third.',
      'Moving the caption onto or off the picture swaps the default colours, unless you have chosen your own.',
      'For a credit line such as Photo: A. Rao, use Small and line it up on the left.',
    ],
    faqs: [
      {
        q: 'Does the caption cover part of my picture?',
        a: 'Only if you choose Over the bottom edge. Below and above add a band outside the picture, so every pixel of it stays visible.',
      },
      {
        q: 'What format is the download?',
        a: 'The same as the picture where a browser can write it: a JPEG stays a JPEG, a PNG stays a PNG. HEIC from a phone becomes a JPEG.',
      },
      {
        q: 'Can I add a caption to several pictures at once?',
        a: 'Not here. This tool does one picture at a time, so you can read each caption on its own picture before saving.',
      },
    ],
  },
  article: {
    heading: 'Captioning a photo for a newsletter',
    paragraphs: [
      'A newsletter often has one photo with one line under it saying what it shows. Many email tools put captions in a separate text block that drifts away from the photo on a phone. Putting the caption in the picture itself keeps the two together wherever the email is read.',
      'Take a photo 1200 pixels wide and 800 tall, and type The harbour at Kochi at sunrise. With the medium size, the text is a 24th of the width, 50 pixels. The band has 38 pixels of space above and below the text, and each line takes 65 pixels. The caption fits on one line, so the band is 141 pixels tall and the picture becomes 1200 by 941. The note above the button says so before you save.',
      'Make the caption longer, say with a sentence about the fishing boats, and it wraps onto a second line at the same size. The band grows to 206 pixels. If you would rather keep the picture its original height, choose Over the bottom edge: the band is laid across the bottom of the photo, dark and slightly see-through, with white text, and the file stays 1200 by 800.',
      'The font list has sans serif, serif, a heavy poster face, a typewriter face and a handwriting face, all from fonts your computer already has. Pick centre or left alignment, and any band and text colours you like. Keep the two far apart in brightness so the caption is easy to read.',
      'There are limits. The caption is one block of plain text, with no bold words, links or emoji colour control. Fonts depend on your system, so another computer may show a slightly different face, though the saved picture keeps what you saw. A very long caption makes a very tall band; a caption is best kept to a sentence or two. Pictures up to 8000 pixels on a side are accepted.',
    ],
  },
};

export default copy;
