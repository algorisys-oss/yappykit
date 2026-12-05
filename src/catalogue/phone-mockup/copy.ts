import type { ToolCopy } from '../types';

/** Phone Mockup: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Phone Mockup: Put a Screenshot on a Phone Frame | YappyKit',
  seoDescription:
    'Put an app screenshot on a simple drawn phone with rounded screen corners and an optional notch or island. Portrait or landscape, PNG, made in your browser.',
  heroTitle: 'Phone Mockup',
  heroNote:
    'Choose a phone screenshot. It is set into a phone drawn from clean shapes, with rounded screen corners and a camera notch or island if you want one.',
  content: {
    howItWorks: [
      'The phone is drawn around your screenshot: a body with side buttons, a dark bezel 4 percent of the screen width, and screen corners rounded by 9 percent of it. It is a generic phone, not any brand, and has no logo.',
      'A screenshot wider than it is tall gets a phone on its side, with the camera cut-out on the left.',
      'The screenshot is drawn at its own pixel size. Its corners are rounded to the screen, and a notch or island covers the strip under it, just as on a real phone.',
    ],
    steps: [
      'Choose, drop or paste a screenshot from a phone.',
      'Pick a silver or graphite body and a camera cut-out: none, notch or island.',
      'Choose a drop shadow and a transparent or coloured background.',
      'Check the preview, then press Download PNG.',
    ],
    tips: [
      'Phone screenshots already include the status bar. If a notch or island would cover something you need, choose None.',
      'For an app store style image, put the phone on a coloured background and add your headline afterwards with Add Text to Image.',
      'Graphite reads well on light colours, silver on dark ones.',
    ],
    faqs: [
      {
        q: 'Does the frame cover any of my screenshot?',
        a: 'A little. The corners are rounded to match the screen, and a notch or island covers a small area at the top, as the real camera does. Choose None for the cut-out to keep the top fully visible.',
      },
      {
        q: 'Can I use a landscape screenshot?',
        a: 'Yes. When the screenshot is wider than it is tall, the phone is drawn on its side with the cut-out on the left and the buttons on the long edges.',
      },
      {
        q: 'Is the screenshot scaled down?',
        a: 'No. The phone is sized from the screenshot, so a 1170-pixel-wide capture fills a 1170-pixel-wide screen in the PNG, pixel for pixel.',
      },
    ],
  },
  article: {
    heading: 'Showing an app screen in a launch post',
    paragraphs: [
      'A bare phone screenshot in a blog post or a slide is a tall white rectangle that people read as a document, not as an app. Put it in a phone and readers know at once what they are looking at. This tool draws that phone around the screenshot, so the screen in the picture is your capture at full resolution.',
      'Take a screenshot from a phone that is 1170 by 2532 pixels. The bezel is 4 percent of the short side, 47 pixels, so the body is 1264 by 2626. Side buttons stick out 21 pixels on each side, which makes the finished picture 1306 by 2626 with no shadow. The screen corners are rounded by 105 pixels, close to what modern phones use, and the island sits just below the top edge of the screen.',
      'With the drop shadow on, the picture gains 6 percent of its longer side on every edge, here 158 pixels, and comes to 1622 by 2942. A transparent background suits a web page with its own colour. A coloured background suits an image you will post as it is, because the colour behind a transparent picture depends on the app showing it.',
      'Turn the phone by using a landscape screenshot: a 2532 by 1170 capture of a game or a video gives a phone on its side, 2626 by 1306, with the camera cut-out moved to the left edge where it is on a real phone held that way.',
      'Some limits. The phone faces straight on, with no perspective or hand holding it, because tilting the screen would blur it. The cut-out covers a few pixels of the status bar and the rounded corners hide a few more; choose None if that matters. It is drawn from plain shapes and does not copy any maker. Pictures up to 8000 pixels on a side are accepted.',
    ],
  },
};

export default copy;
