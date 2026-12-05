import type { ToolCopy } from '../types';

/** macOS Window Frame: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'macOS Window Frame: Mac-Style Window for Screenshots | YappyKit',
  seoDescription:
    'Put a screenshot in a Mac-style window with three coloured buttons and a title. Light or dark, with a shadow. A sharp PNG, made in your browser.',
  heroTitle: 'macOS Window Frame',
  heroNote:
    'Choose a screenshot of an app. It gets a title bar with red, yellow and green buttons and the title you type, and saves as a sharp PNG.',
  content: {
    howItWorks: [
      'The window is drawn from plain shapes: a rounded rectangle, a 32-pixel title bar, three coloured dots and a centred title. It copies no system artwork.',
      'The screenshot is drawn into the PNG at its own pixel size, on whole pixels, so text in it stays as crisp as the capture.',
      'A Retina capture has twice the pixels of the same window on a standard screen, so the Retina setting doubles the bar, the buttons and the title to match.',
    ],
    steps: [
      'Choose, drop or paste a screenshot of an app or a window.',
      'Type a window title, or leave it empty for a bar with buttons only.',
      'Pick a light or dark bar and the kind of screen the capture came from.',
      'Choose a shadow and background, then press Download PNG.',
    ],
    tips: [
      'Capture the app without its own window first, for example with the area screenshot, so the frame is not doubled.',
      'A dark bar suits an app with a dark interface; a light one suits documents and websites.',
      'Leave the title short. A long title is cut with an ellipsis so it never runs into the buttons.',
    ],
    faqs: [
      {
        q: 'Does this need a Mac?',
        a: 'No. It works in any modern browser on Windows, Linux, Android or a Mac. The window is drawn by this page, not taken from the system.',
      },
      {
        q: 'Why does my title not show?',
        a: 'The title needs at least 40 pixels between the buttons on the left and the matching space on the right. On a very narrow screenshot there is no room, so the bar shows buttons only.',
      },
      {
        q: 'Are the corners of my screenshot cut off?',
        a: 'The bottom corners are rounded by 10 pixels to match the window, so a few corner pixels are hidden. Nothing else in the screenshot is covered or changed.',
      },
    ],
  },
  article: {
    heading: 'A clean window for an app screenshot in the docs',
    paragraphs: [
      'Documentation screenshots often come out cropped in odd places: half a menu bar at the top, a sliver of desktop at the side. Cropping tightly to the app and adding a drawn window frame gives every screenshot in a guide the same clean edge, whatever machine took it.',
      'Take a capture of a notes app at 1440 by 900 pixels on an ordinary monitor. Type Notes as the title and keep the standard screen setting. The result is 1440 by 932 pixels: a 32-pixel bar with three dots on the left and the title in the middle, then your capture underneath, untouched. With the shadow on, the PNG gains padding of 6 percent of its longer side on every edge, so the shadow has room to fall without being clipped at the border.',
      'On a laptop with a Retina screen the same window captures at 2880 by 1800. A 32-pixel bar on that would look half as tall as it should once the picture is shown at its intended size. Choose the Retina option and the bar becomes 64 pixels, with buttons and title doubled, so the proportions match the standard version exactly. Mixing captures from both kinds of screen in one guide still looks consistent, as long as each one gets the right setting.',
      'The light bar suits most documentation. The dark bar suits apps people use in dark mode, and it looks right on a dark slide. With a background colour instead of transparent, the PNG has no see-through parts, which some email clients and older editors handle better.',
      'There are limits. The frame is a generic window in the Mac style, with no toolbar, sidebar or app icon, and the buttons are plain coloured dots. It does not read the real title of the app; it shows what you type. The screenshot keeps its exact pixels, so a blurry or scaled capture stays that way. The tool takes pictures up to 8000 pixels on a side.',
    ],
  },
};

export default copy;
