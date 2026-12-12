import type { ToolCopy } from '../types';

/** Click Speed Test: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "CPS Test: Check Your Clicks Per Second | YappyKit",
  "seoDescription": "How fast can you click? Count your clicks per second over 5, 10 or 30 seconds, with your fastest gap between clicks and a check for a double-clicking mouse.",
  "heroTitle": "Click speed test (CPS)",
  "heroNote": "Choose a length and click the panel as fast as you can. The clock starts on your first click and the result is your clicks per second.",
  "content": {
    "howItWorks": [
      "The first click starts the clock, so the time it takes you to react is not counted against you. Every click after that is counted until the time runs out, and the panel shows the count and your speed as you go.",
      "Clicks are counted the moment the button goes down, using the timestamp the browser gives each press. That is more precise than counting finished clicks, and it does not miss presses when you click very fast.",
      "At the end the page shows your clicks per second and the shortest gap between two clicks. A gap under 20 ms is faster than any finger can press twice, which usually means the mouse switch is bouncing and registering one press as two.",
      "A short pause after each run stops the last frantic click from starting a new one by accident."
    ],
    "steps": [
      "Choose 5, 10 or 30 seconds.",
      "Put your cursor over the panel.",
      "Click once to start, then keep clicking as fast as you can.",
      "Read your clicks per second when the time runs out."
    ],
    "tips": [
      "Five seconds measures burst speed. Thirty seconds shows how long you can keep it up.",
      "A mouse with a light switch and short travel is faster to click.",
      "If you see a warning about a very short gap, run the Mouse Test to check the button for double-clicking.",
      "Rest your wrist. Clicking fast for long can strain it."
    ],
    "faqs": [
      {
        "q": "What is a good CPS?",
        "a": "Most people click about 6 to 8 times per second with normal clicking. Practised players using techniques like jitter clicking reach 10 to 14, and butterfly clicking with two fingers can go higher."
      },
      {
        "q": "Does the time before my first click count?",
        "a": "No. The clock starts on your first click, so only your clicking speed is measured, not your reaction."
      },
      {
        "q": "Why does it warn me about a 5 ms gap?",
        "a": "No one can press a button twice in 5 ms. A gap that short usually means the mouse switch bounced and sent two clicks for one press, which shows up in games and everyday use as unwanted double-clicks."
      },
      {
        "q": "Is my score saved?",
        "a": "No. It stays on the page until you leave. Nothing is stored or sent."
      }
    ]
  },
  "article": {
    "heading": "Clicks per second: what is fast, how it is counted, and what it says about your mouse",
    "paragraphs": [
      "Clicks per second, or CPS, is a simple measure: how many times you press the mouse button in a second, averaged over a run. It matters in a handful of games that reward fast clicking, and it is a popular challenge on its own. Most people click about six to eight times a second without practice.",
      "Faster clicking uses technique more than strength. Jitter clicking tenses the forearm so the hand vibrates over the button, and practised players reach 10 to 14 clicks a second this way. Butterfly clicking alternates two fingers on one button and can go higher still. Both are hard on the wrist if done for long, so take breaks.",
      "How a test counts matters at high speed. This page counts each press when the button goes down and uses the browser’s own timestamp for it. A test that counts finished clicks, button down and up, can drop presses when the finger lifts only partway between them. Starting the clock on the first press also keeps reaction time out of the score.",
      "The length changes what you are measuring. Five seconds is a sprint, close to your top speed. Ten seconds is the usual standard. Thirty seconds tests how well you hold the pace as your arm tires, and most people drop noticeably towards the end.",
      "On a phone or tablet, taps are counted the same way, the moment your finger touches the panel. Tapping with two thumbs in turn is usually faster than one finger, and touch screens add a little delay of their own, so compare scores on the same device.",
      "The fastest gap between two clicks is also a quick health check for the mouse. Human fingers cannot press twice within about 20 ms. If the page reports a gap shorter than that, the switch inside the mouse probably bounced, sending two clicks for one press. That is the same fault that causes unwanted double-clicks, and the Mouse Test on this site can confirm it."
    ]
  }
};

export default copy;
