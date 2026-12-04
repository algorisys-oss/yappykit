import type { ToolCopy } from '../types';

/** Resolution Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Resolution Calculator: Megapixels, Aspect Ratio, PPI | YappyKit',
  seoDescription:
    'Type a resolution such as 1920 x 1080 or 4K to see its megapixels, aspect ratio, pixel density on a screen of any size and the largest sharp print.',
  heroTitle: 'Resolution Calculator',
  heroNote:
    'Type a resolution, such as 1920 x 1080 or 4K, to see its megapixels and aspect ratio, how sharp it looks on a screen, and how big it prints.',
  content: {
    howItWorks: [
      'Pixels are width times height, and megapixels are pixels divided by a million. The aspect ratio is the width and height divided by their greatest common divisor, so 1920 x 1080 becomes 16:9.',
      'A ratio within 2% of a common one is named as approximately that ratio. 1366 x 768 is exactly 683:384, which is close to 16:9.',
      'Pixel density is the diagonal in pixels divided by the diagonal in inches. Print size is pixels divided by dots per inch. Everything runs on this page.',
    ],
    steps: [
      'Type a resolution, such as 3840 x 2160, or a name such as 4K or 1080p.',
      'For a screen, type its size in inches, measured corner to corner. Leave it blank for a photo.',
      'Pick what the print is for, from close-up photos at 300 dpi to banners at 100 dpi.',
      'Read the megapixels, aspect ratio, pixel density and print size, and press Copy beside any of them.',
    ],
    tips: [
      'The separator can be x, ×, * or the word by, and commas in the numbers are fine: 3,840 × 2,160 works.',
      'For a phone photo, find the pixel size in the photo details and type it here to see how large it can be printed.',
      'At normal viewing distance, a laptop or monitor above about 110 PPI looks smooth to most people. Phones need much more, because they are held closer.',
    ],
    faqs: [
      {
        q: 'What resolution is 4K?',
        a: 'For TVs and monitors, 4K means UHD, 3840 x 2160 pixels, which is what this page uses. Cinema 4K, called DCI 4K, is 4096 x 2160. Type that size to see it.',
      },
      {
        q: 'Why does it say 21:9 (approx.) for my ultrawide monitor?',
        a: 'Monitors sold as 21:9 are not quite 21:9. 2560 x 1080 is exactly 64:27, which is 2.37:1, while 21:9 is 2.33:1. The page shows the exact ratio and names the common one it is close to.',
      },
      {
        q: 'How many pixels per inch does my screen have?',
        a: 'Type its resolution and its diagonal in inches. A 24-inch 1920 x 1080 monitor has 91.8 PPI, and a 27-inch 3840 x 2160 monitor has 163.2 PPI.',
      },
      {
        q: 'Is 300 dpi a rule for printing?',
        a: 'It is a common target for photos seen at arm’s length. Posters and banners are seen from further away and look fine at 150 or 100 dpi, which lets the same image print much larger.',
      },
    ],
  },
  article: {
    heading: 'What a resolution tells you about a screen or a print',
    paragraphs: [
      'A resolution is just two numbers, the width and the height in pixels, but several useful facts follow from them. Multiply them to get the pixel count. 1920 x 1080 is 2,073,600 pixels, or 2.07 megapixels. Divide both by their greatest common divisor to get the aspect ratio. The greatest common divisor of 1920 and 1080 is 120, which gives 16:9.',
      'Many real resolutions do not reduce to a neat ratio. A common laptop screen of 1366 x 768 reduces to 683:384. A monitor sold as 21:9 at 2560 x 1080 is really 64:27. This page shows the exact ratio, and when it is within 2% of a familiar one it adds that name with "approx.", so you can see both the truth and the label on the box.',
      'On a screen, sharpness depends on pixel density, the number of pixels per inch along the diagonal. Here is a worked example. A 27-inch monitor at 3840 x 2160 has a diagonal of 4,405.8 pixels. Divide by 27 inches to get 163.2 PPI. The same resolution on a 55-inch TV is only 80.1 PPI, which looks fine from a sofa. The page also gives the visible width and height of the screen, worked out from the diagonal and the pixel shape.',
      'In print, size depends on how many dots per inch the printer is given. A 24 megapixel photo of 6000 x 4000 at 300 dpi prints at 20 x 13.33 inches, or 50.8 x 33.87 cm. At 150 dpi the same file makes a 40 x 26.67 inch poster, which looks sharp from a step back. Pick what the print is for, and the page does the division.',
      'The tool has limits. It assumes square pixels, which almost every modern screen and camera uses. It ignores display scaling, so a screen set to 150% still has its full pixel count here. A screen’s advertised size is often rounded, so the PPI can be off by a percent or two. It names 4K as UHD, not the wider cinema standard. Print sizes are the largest sharp print at your chosen dpi, not a limit; a printer will scale a file to any size.',
    ],
  },
};

export default copy;
