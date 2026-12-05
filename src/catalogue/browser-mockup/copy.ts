import type { ToolCopy } from '../types';

/** Browser Mockup: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Browser Mockup: Put a Screenshot in a Browser Frame | YappyKit',
  seoDescription:
    'Put a screenshot in a browser window with your own address bar text, light or dark, with a shadow and background. Free, sharp PNG, made in your browser.',
  heroTitle: 'Browser Mockup',
  heroNote:
    'Choose a screenshot of a web page. It gets a browser bar with back and forward arrows and the address you type, and saves as a sharp PNG.',
  content: {
    howItWorks: [
      'The frame is drawn around the screenshot, never over it. The screenshot is copied into the PNG at its own pixel size, so the text in it is exactly as sharp as it was when you captured it.',
      'The bar is 44 pixels tall for a capture from a standard screen and 88 pixels for one from a Retina or high-DPI screen, so the frame looks the same size next to the page either way.',
      'Everything is drawn in this tab, and the full-size PNG is painted in a background worker where the browser allows it. The screenshot is not uploaded anywhere.',
    ],
    steps: [
      'Choose, drop or paste a screenshot of a web page.',
      'Type the address you want in the bar, and pick a light or dark window.',
      'Say whether the screenshot came from a standard screen or a Retina one.',
      'Pick a drop shadow and a transparent or coloured background, then press Download PNG.',
    ],
    tips: [
      'Type a short address such as yourproduct.com/pricing. A long one is cut with an ellipsis rather than squeezed.',
      'For a slide, a coloured background that matches the slide looks better than a transparent one with a shadow on white.',
      'A screenshot from a MacBook is almost always a Retina capture. If the bar looks tiny, switch the screen setting.',
    ],
    faqs: [
      {
        q: 'Is the screenshot resized or compressed?',
        a: 'No. It is drawn into the PNG at its own width and height on whole pixels, and PNG is lossless. Only the frame, the shadow and the background are added around it.',
      },
      {
        q: 'Does the frame copy a real browser?',
        a: 'No. It is a generic window: a rounded bar, two arrows and an address field, drawn from plain shapes. It carries no browser logo or icon, so it suits a page about any product.',
      },
      {
        q: 'Why is the background transparent by default?',
        a: 'A transparent PNG drops onto any slide, document or web page and takes that colour. The rounded corners and the shadow then sit on whatever is behind them.',
      },
      {
        q: 'What is the largest screenshot it takes?',
        a: 'Up to 8000 pixels on a side. A full-page capture taller than that should be cut into parts first with the screenshot splitter.',
      },
    ],
  },
  article: {
    heading: 'Framing a pricing page screenshot for a launch post',
    paragraphs: [
      'Say you are announcing new pricing and want the pricing page in the post. A raw screenshot of a white page on a white blog reads as a grey box with no edges. A browser frame gives it edges, tells the reader at a glance that this is a web page, and puts your address in front of them.',
      'Take a capture of the page at 1280 by 800 pixels on an ordinary monitor. Leave the screen setting on standard, type yourproduct.com/pricing in the address field, and keep the light window. The result is 1280 by 844 pixels: the 44-pixel bar sits on top, and the page below it is the same 1,024,000 pixels you captured, not one of them changed. Turn on the drop shadow and the PNG grows to 1434 by 998, because the shadow needs room to fall. The padding is 6 percent of the longer side, here 77 pixels on each edge.',
      'Now take the same page on a laptop with a Retina screen. The capture is 2560 by 1600, twice the pixels in each direction for the same view. With the screen setting on standard, the bar would be 44 pixels on a 2560-pixel page and look like a thin strip. Choose the Retina option and the bar becomes 88 pixels, the arrows and the address grow with it, and the frame matches the page. The file is 2560 by 1688, and the page in it is still pin-sharp on a high-density display.',
      'A dark window suits a product with a dark interface, and a coloured background suits a slide or a social post with a set colour. With a background colour the PNG has no transparent parts at all, so it pastes the same everywhere.',
      'The limits are plain. The frame is a generic browser, not a copy of any real one, so it has no tabs, bookmarks or extension icons. The address is text you type: it is not checked or linked. The screenshot keeps its exact pixels, so a blurry capture stays blurry; take a fresh one at the size you need. Screenshots up to 8000 pixels on a side are accepted, and the finished PNG must stay inside what a browser can draw.',
    ],
  },
};

export default copy;
