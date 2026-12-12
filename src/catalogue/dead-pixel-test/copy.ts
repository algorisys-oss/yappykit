import type { ToolCopy } from '../types';

/** Dead Pixel Test: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Dead Pixel Test: Check Your Screen for Bad Pixels | YappyKit",
  "seoDescription": "Find dead and stuck pixels: fill your screen with black, white, red, green, blue and grey, one at a time. Works on monitors, laptops, TVs and phones.",
  "heroTitle": "Dead pixel test",
  "heroNote": "Start the test to fill your whole screen with one solid colour at a time. Look for any dot that does not match. Click or press the arrow keys to change colour, and Esc to finish.",
  "content": {
    "howItWorks": [
      "Every pixel on a screen is made of red, green and blue sub-pixels. A dead pixel has stopped working and stays dark. A stuck pixel has one or more sub-pixels stuck on, so it stays lit in one colour. Both are easiest to see against a solid background of the right colour.",
      "The test fills the screen with six colours in turn. On black, a stuck pixel shows as a bright dot. On white, a dead pixel shows as a dark one. On red, green and blue, a sub-pixel that is stuck or dead shows as a dot of the wrong colour. On grey, uneven patches show backlight bleed or clouding.",
      "Nothing flashes or changes by itself. The colour only changes when you click or press a key, so you can take as long as you need on each one.",
      "The test runs full screen where the browser allows it. On iPhone, where pages cannot go full screen, the colour fills the browser window instead."
    ],
    "steps": [
      "Clean the screen first, so dust is not mistaken for a pixel.",
      "Press Start the full-screen test.",
      "Look slowly across the whole screen on each colour, then click or press the right arrow for the next.",
      "Press Esc or Finish when you are done."
    ],
    "tips": [
      "Test in a dim room. Stuck pixels stand out more against black when there is no glare.",
      "Look from a little further back as well as up close. Some faults show better from a distance.",
      "If you find one, note its colour and position before contacting the seller or manufacturer.",
      "Test a new monitor or laptop as soon as it arrives. Return windows are often short."
    ],
    "faqs": [
      {
        "q": "How do I check for dead pixels?",
        "a": "Start the test and look across the screen on each colour. A dot that stays dark on white is dead, and a dot that stays lit on black is stuck. Red, green and blue show faulty sub-pixels."
      },
      {
        "q": "What is the difference between a dead and a stuck pixel?",
        "a": "A dead pixel receives no power and stays black. A stuck pixel has sub-pixels that stay on, so it shows red, green, blue or white whatever the image. Stuck pixels sometimes recover; dead ones rarely do."
      },
      {
        "q": "Does it work on a TV or phone?",
        "a": "Yes. Open the page in the TV’s browser or on the phone. Phones that cannot go full screen fill the browser window instead, so scroll to check the edges."
      },
      {
        "q": "Will this fix a stuck pixel?",
        "a": "No. This page only finds faulty pixels. It does not flash colours, which some fixing tools do, because rapid flashing can be harmful for people with photosensitive conditions."
      }
    ]
  },
  "article": {
    "heading": "Dead pixels, stuck pixels and what to do when you find one",
    "paragraphs": [
      "A modern screen is a grid of millions of pixels, and each pixel is three smaller sub-pixels: red, green and blue. Mixing them at different brightness makes every colour you see. When one of those parts fails, the pixel stops matching its neighbours, and the right background colour makes the fault obvious.",
      "A dead pixel is one that gets no signal at all. On most LCD screens it stays black, so the place to see it is on a white or bright background. A stuck pixel is the opposite: one or more of its sub-pixels is always on. It shows as a red, green, blue or white dot, easiest to see on black. A pixel that is only wrong on one of the red, green or blue screens has a single faulty sub-pixel.",
      "Not every dot is a pixel. Dust on the surface or under a screen protector looks like a dark spot, which is why cleaning first matters. A dot that moves when you press gently near it, or that you can see from an angle but not head on, is usually on the surface. A real pixel fault stays exactly where it is, at every angle.",
      "The grey screen tests something different. On LCD screens, light from the backlight can leak around the edges, called bleed, or show as uneven patches, called clouding. Both are easiest to see on mid grey in a dark room. Some is normal, especially on large or cheaper panels, but bright patches that show in dark films are worth reporting.",
      "If you find a fault on a new screen, check the seller’s return window and the manufacturer’s pixel policy. Many manufacturers only replace a screen after a set number of faulty pixels, and some count bright stuck pixels more strictly than dark ones. Note the colour and rough position of each fault. A clear description makes a claim much easier."
    ]
  }
};

export default copy;
