import type { ToolCopy } from '../types';

/** Windows Window Frame: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Windows Window Frame: Add a Title Bar to a Screenshot | YappyKit',
  seoDescription:
    'Put a screenshot in a Windows-style window with a title and minimise, maximise and close buttons. Light or dark, sharp PNG, made in your browser.',
  heroTitle: 'Windows Window Frame',
  heroNote:
    'Choose a screenshot of a program. It gets a title bar with your title on the left and minimise, maximise and close on the right.',
  content: {
    howItWorks: [
      'The window is drawn from plain shapes: a 32-pixel title bar with gently rounded corners, a thin border, your title on the left and three 46-pixel buttons on the right with a dash, a square and a cross.',
      'The screenshot is drawn into the PNG at its own pixel size. Nothing in it is scaled or recompressed, so text stays as sharp as you captured it.',
      'For a capture from a high-DPI screen set to 200 percent scaling, the 2× setting doubles the bar and buttons so they keep their proportions.',
    ],
    steps: [
      'Choose, drop or paste a screenshot of a program window.',
      'Type the title you want in the bar.',
      'Pick light or dark, and the kind of screen the capture came from.',
      'Choose a shadow and background, then press Download PNG.',
    ],
    tips: [
      'Press Alt and Print Screen in Windows to capture only the active window, then crop off its own title bar if you want this one instead.',
      'For a laptop set to 150 percent scaling, the standard setting usually looks closer than the 2× one.',
      'The buttons are drawn right to left as they fit, so a very narrow screenshot keeps at least the close button.',
    ],
    faqs: [
      {
        q: 'Is this a copy of a real Windows title bar?',
        a: 'No. It is a generic window in that style, drawn from a rectangle, a dash, a square and a cross. There is no logo, icon or system artwork in it.',
      },
      {
        q: 'Why is the title on the left?',
        a: 'That is where Windows programs put it, and where people expect it. The title is cut with an ellipsis before it reaches the buttons.',
      },
      {
        q: 'Does the screenshot lose quality?',
        a: 'No. The download is a PNG, which is lossless, and the screenshot is placed at its own size on whole pixels.',
      },
    ],
  },
  article: {
    heading: 'Framing a report screenshot for a training slide',
    paragraphs: [
      'Training slides for office software often show a screenshot of one program window. A capture of just the content area looks unfinished, while a capture of the whole desktop shows taskbars, other windows and notifications nobody needs to see. A clean drawn title bar is the middle way.',
      'Capture a spreadsheet at 1920 by 1080 pixels on a standard monitor, then crop it to the content. Type Quarterly report.xlsx as the title and leave the screen setting on standard. The result is 1920 by 1112 pixels: a 32-pixel bar with the title on the left, a dash, a square and a cross on the right, and the spreadsheet underneath at exactly its own pixels. Every cell border and every digit stays as crisp as it was on screen.',
      'A slide usually has a set background colour. Choose a coloured background and type in the slide colour, and turn on the drop shadow. The PNG grows by 6 percent of its longer side on each edge, here 115 pixels, and the window floats over the slide colour with a soft shadow below it. Because the background is solid, the picture looks the same in every presentation program.',
      'Laptops are often set to 150 or 200 percent scaling. At 200 percent, the same window captures at twice the pixels in each direction, and the 2× setting doubles the bar to 64 pixels to match. At 150 percent there is no exact setting; the standard one usually looks closer, because a bar a little thin reads better than one a little heavy.',
      'The limits are clear. The frame has a title bar only: no menus, ribbon or status bar, because those belong to the program in the screenshot. The title is text you type, and the buttons are drawings that do nothing. The screenshot keeps its exact pixels, so a blurry capture stays blurry. Pictures up to 8000 pixels on a side are accepted.',
    ],
  },
};

export default copy;
