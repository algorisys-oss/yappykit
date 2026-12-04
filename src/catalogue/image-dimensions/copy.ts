import type { ToolCopy } from '../types';

/** Image Dimensions: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Image Dimensions: Width, Height, Aspect Ratio and Print Size | YappyKit',
  seoDescription:
    'See the width and height of one picture or many, with the aspect ratio, nearest common ratio, megapixels, file size and print size at any dpi. Nothing is uploaded.',
  heroTitle: 'Image Dimensions',
  heroNote:
    'Choose pictures to see their width and height in pixels, aspect ratio, megapixels, file size and how large they print at the dpi you pick.',
  content: {
    howItWorks: [
      'Your browser opens each picture on your device and reads its size. Nothing is uploaded, and each picture is let go as soon as it is measured.',
      'The aspect ratio is the width and height in lowest terms: 1920 by 1080 is 16:9, and 1366 by 768 is 683:384. The nearest common ratio names the familiar shape it is closest to, and says whether it matches exactly.',
      'The print size is the pixels divided by the dots per inch. A 3000 by 2000 photo at 300 dpi prints at 10 by 6.67 inches, or 25.4 by 16.93 cm.',
      'The size shown is the size you see. A phone photo stored sideways with an orientation tag is measured after the tag is applied, so a portrait photo reads as portrait.',
    ],
    steps: [
      'Choose a picture, or many at once. You can also paste one with Ctrl+V.',
      'Read the width and height, ratio, megapixels and file size for each one.',
      'Pick a print resolution to see how large each picture prints.',
      'Remove pictures from the list or clear it to start again.',
    ],
    tips: [
      'A site that asks for "at least 1080 by 1080" wants both numbers at or above that, not the file size in KB.',
      'Close but not exact ratios matter: a 1080 by 1349 picture is not 4:5, and an app that needs exactly 4:5 may trim a row of pixels from it.',
      '300 dpi is the usual target for a photo print held in the hand. A poster seen from a few steps away looks fine at 150.',
      'Megapixels tell you about detail, not file size. A 12 MP JPEG can be 2 MB or 8 MB depending on its quality and content.',
    ],
    faqs: [
      {
        q: 'Why does my photo show different dimensions from my computer\'s file details?',
        a: 'Many phone photos are stored sideways with a tag that says to turn them. Some file browsers report the stored size, width first. This page reports the size as the photo is shown, after the turn, which is the size apps and websites use.',
      },
      {
        q: 'Does the dpi setting change the picture?',
        a: 'No. Dots per inch only says how many pixels go into each inch of paper. The picture keeps the same pixels; a higher dpi gives a smaller, sharper print, and a lower dpi a bigger, softer one.',
      },
      {
        q: 'What is the difference between the aspect ratio and the nearest common ratio?',
        a: 'The aspect ratio is exact: the width and height divided by their largest common factor. The nearest common ratio is the familiar shape, such as 16:9 or 4:3, that is closest. For 1366 by 768 the exact ratio is 683:384, and the nearest common one is 16:9, close but not exact.',
      },
    ],
  },
  article: {
    heading: 'Checking a batch of photos before sending them to print',
    paragraphs: [
      'Say a print shop asks for photos "at least 300 dpi at 6 by 4 inches". That is a pixel count in disguise: 6 inches times 300 dots is 1800 pixels, and 4 inches times 300 is 1200. Choose the whole folder at once and the page lists every photo with its width and height. Any photo with fewer than 1800 by 1200 pixels, the long side against the long side, will print softer than the shop wants.',
      'Take three of them. A 4032 by 3024 phone photo is 12.2 megapixels, has a ratio of 4:3, and prints at 13.44 by 10.08 inches at 300 dpi, far more than 6 by 4 needs. A 1600 by 1200 photo from an old camera prints at 5.33 by 4 inches at 300 dpi: just short across. A 1080 by 1350 picture saved from a social app is 4:5 and prints at 3.6 by 4.5 inches; it is the wrong shape for 6 by 4 as well as too small, so the shop would have to crop it.',
      'The ratio line explains the cropping. A 6 by 4 print is 3:2. The 4:3 phone photo is close but not the same, so a strip will be trimmed from the long side. The ratio is shown in lowest terms, so a 1600 by 1067 picture shows as 1600:1067, which is clearly not 3:2 even though the nearest common ratio line says 3:2 and adds "close, not exact". That one pixel row is the difference between a print that fits and one that gets trimmed.',
      'The dpi choice changes only the print size, never the pictures. Switch to 150 dpi and the same 1600 by 1200 photo prints at 10.67 by 8 inches, which is fine for a poster seen from a step back. Other takes any number, such as 240, which some photo labs use. A line under each picture says what that dpi is good for, using the same bands as the Resolution Calculator.',
      'There are honest limits. The page reads the pixel size, not the dpi value stored in the file, because the stored value is only a suggestion that printers and websites mostly ignore. It lists up to 100 pictures at a time. Animated GIFs report the size of the first frame. The file size is the size of the file you chose, not what it would be if saved in another format; Image Compressor shows that.',
    ],
  },
};

export default copy;
