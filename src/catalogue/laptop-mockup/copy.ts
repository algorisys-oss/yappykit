import type { ToolCopy } from '../types';

/** Laptop Mockup: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Laptop Mockup: Put a Screenshot on a Laptop Screen | YappyKit',
  seoDescription:
    'Put a screenshot on a simple drawn laptop, silver or graphite, with a shadow and background. The screen keeps every pixel. Free PNG, made in your browser.',
  heroTitle: 'Laptop Mockup',
  heroNote:
    'Choose a screenshot. It is set into a laptop drawn from clean shapes, a bezel and a base, and saved as a PNG with the screen at full sharpness.',
  content: {
    howItWorks: [
      'The laptop is drawn around your screenshot from rectangles and one dot for the camera. It is a generic shape, not a picture of any brand of computer, and it carries no logo.',
      'The bezel is 2.5 percent of the screenshot width, a little more at the top for the camera, and the base is 14 percent wider than the lid. The laptop is sized from your screenshot, so the screen is always exactly its pixels.',
      'The full-size picture is painted in a background worker where the browser allows it. Nothing is uploaded.',
    ],
    steps: [
      'Choose, drop or paste a screenshot, ideally of a whole laptop screen.',
      'Pick a silver or graphite body.',
      'Choose a drop shadow and a transparent or coloured background.',
      'Check the preview and the size, then press Download PNG.',
    ],
    tips: [
      'A screenshot in a laptop shape, such as 1440 by 900 or 1920 by 1200, looks most natural. Any shape works, but a tall one makes a tall laptop.',
      'Graphite stands out on a light slide; silver on a dark one.',
      'For a landing page hero, a transparent background with a shadow lets the laptop sit on any section colour.',
    ],
    faqs: [
      {
        q: 'Is the screenshot squeezed to fit a fixed laptop?',
        a: 'No. The laptop is built around the screenshot, so the screen is exactly as wide and tall as your capture and nothing is scaled.',
      },
      {
        q: 'Is it a picture of a real laptop model?',
        a: 'No. It is drawn from plain shapes: a dark bezel, a thin rim, a base with a groove. It is meant to read as "a laptop", not as any particular one.',
      },
      {
        q: 'Can I angle the laptop or show it in 3D?',
        a: 'Not here. The laptop faces straight on. An angled view would have to bend the screenshot, and then it could no longer keep every pixel sharp.',
      },
    ],
  },
  article: {
    heading: 'A product screenshot on a laptop for a landing page',
    paragraphs: [
      'A landing page often shows the product on a device, because a laptop frame says "this runs on your computer" faster than words. Stock device photos are the usual way, but they come at fixed sizes and angles, and fitting a screenshot into them means scaling it, which softens the text. This tool works the other way round: it draws the laptop around your screenshot at whatever size it is.',
      'Take a dashboard capture of 1440 by 900 pixels. The bezel is 2.5 percent of the width, 36 pixels, with 54 pixels at the top where the camera dot sits. The lid comes to 1512 by 990. The base is 14 percent wider than the lid and 3 percent of its width tall, so the whole laptop is 1724 by 1035 pixels. The dashboard sits inside at its own 1440 by 900, on whole pixels, untouched.',
      'Turn on the shadow and the PNG gains padding of 6 percent of its longer side on each edge, here 103 pixels, so the shadow under the base is not clipped. The finished file is 1930 by 1241. With a transparent background, the rounded top corners and the shadow blend into whatever colour the page section has. With a background colour, the picture is solid and looks the same everywhere.',
      'Silver and graphite are the two body colours. The bezel stays near-black in both, as it is on most real laptops, because a dark border makes the screen look brighter.',
      'The limits are worth knowing. The laptop faces straight on; there is no perspective, keyboard or reflection, because bending the screenshot would cost its sharpness. It is drawn from simple shapes and does not imitate any manufacturer. A screenshot that is tall rather than wide gives an odd, tall laptop; a phone mockup suits that better. Pictures up to 8000 pixels on a side are accepted.',
    ],
  },
};

export default copy;
