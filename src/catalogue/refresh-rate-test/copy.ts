import type { ToolCopy } from '../types';

/** Refresh Rate Test: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Refresh Rate Test: Check Your Monitor’s Hz Online | YappyKit",
  "seoDescription": "See your display’s real refresh rate: 60, 120, 144 Hz or more, measured from the frames your browser draws, with frame time, jitter and late frames.",
  "heroTitle": "Refresh rate test",
  "heroNote": "This page counts the frames your browser draws and names your display’s refresh rate, with frame time, jitter and late frames. The moving square shows the smoothness the number describes.",
  "content": {
    "howItWorks": [
      "A display redraws its picture a fixed number of times a second: 60 for most office monitors and phones, 120 or more for gaming monitors and newer phones and laptops. A browser draws one frame for each refresh, and tells the page each time through requestAnimationFrame.",
      "This page times those calls. The median gap between them is one refresh, so 6.94 ms becomes 144 Hz. A measurement within 3% of a rate panels are sold at is reported as that rate, and the exact figure is shown underneath.",
      "Jitter is how evenly the frames arrive, and late frames are gaps of one and a half frames or more, where the browser missed a refresh. A few late frames are normal on a busy computer. Many mean something is holding the browser back.",
      "What the page measures is the rate your browser renders at. That is your display’s rate unless something caps it: battery saver, a browser setting, a power plan, or the window being on a second monitor that runs slower."
    ],
    "steps": [
      "Open this page on the display you want to test, in a full-size window.",
      "Wait a few seconds for the figure to settle.",
      "If you moved the window to another screen, press Measure again.",
      "Check the rate against what your display is sold as, and look at the late frames if it feels choppy."
    ],
    "tips": [
      "If a 144 Hz monitor shows 60 Hz, check the display settings in your operating system: the refresh rate is often set to 60 by default.",
      "On a laptop, plug in the charger. Battery saver often limits the screen and the browser to 60 Hz.",
      "A cable or port can limit the rate too. Older HDMI versions top out at 60 Hz at high resolutions.",
      "Close other busy tabs and apps if the late frames count keeps climbing."
    ],
    "faqs": [
      {
        "q": "How do I check my monitor’s refresh rate?",
        "a": "Open this page on that monitor and wait a few seconds. The large figure is the rate your browser is drawing at, which is your monitor’s rate unless something is capping it."
      },
      {
        "q": "Why does my 144 Hz monitor show 60 Hz?",
        "a": "Usually because the operating system is set to 60 Hz. On Windows check Settings, System, Display, Advanced display; on a Mac check System Settings, Displays. Battery saver, the cable and the port can also cap it."
      },
      {
        "q": "Is this accurate?",
        "a": "It measures the real gap between frames the browser draws, so it reports what you actually get. If something limits the browser below your display’s rate, this page shows the lower figure, which is the one that matters for what you see."
      },
      {
        "q": "Does it work on phones?",
        "a": "Yes. Phones with 90 or 120 Hz screens show their rate here, though many lower it to 60 Hz to save battery when the screen is not moving much."
      }
    ]
  },
  "article": {
    "heading": "Refresh rate, frame time and why the number you see may be lower than the box says",
    "paragraphs": [
      "Refresh rate is how many times a second a display draws a new picture, measured in hertz. At 60 Hz each frame lasts 16.7 ms; at 120 Hz, 8.3 ms; at 144 Hz, 6.9 ms; at 240 Hz, 4.2 ms. A higher rate makes motion look smoother and makes the screen respond sooner to your mouse, which is why gaming monitors push it as high as they can.",
      "A web page cannot ask the display for its rate directly, but it can watch the browser draw. Browsers call requestAnimationFrame once per frame, in step with the display. This page records the time of each call and takes the median gap over the last few seconds. The median ignores the occasional long gap from a busy moment, which an average would not.",
      "Panels are sold at a short list of rates, such as 60, 75, 120, 144, 165 and 240 Hz. A measured 143.9 Hz is a 144 Hz display, so the page names the nearest one when it is within 3%. If it is not near any, perhaps 100 Hz from a custom setting, the measured figure is shown on its own.",
      "The most common surprise is a high-refresh monitor showing 60 Hz. Operating systems often start a new monitor at 60, the cable may not carry more at that resolution, and laptops on battery frequently limit both the screen and the browser. Each of those is a setting, not a fault, and this page shows the result of all of them together.",
      "Jitter and late frames describe smoothness rather than speed. Jitter is how far the frame gaps stray from the median, and late frames are refreshes the browser missed entirely. On a quiet computer both stay low. If late frames climb while the square crosses the track, something is keeping the browser from drawing in time, and that is what you see as stutter."
    ]
  }
};

export default copy;
