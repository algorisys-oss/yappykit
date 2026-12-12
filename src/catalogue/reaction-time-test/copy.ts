import type { ToolCopy } from '../types';

/** Reaction Time Test: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Reaction Time Test: How Fast Are You, in ms? | YappyKit",
  "seoDescription": "Test your reaction time online: click when the panel turns green. Five rounds give your median, best and average in milliseconds, timed from the frame shown.",
  "heroTitle": "Reaction time test",
  "heroNote": "Click or press Space as soon as the panel turns green. Five rounds give your median, best and average reaction time in milliseconds.",
  "content": {
    "howItWorks": [
      "The panel turns red, then after a random wait of one and a half to four and a half seconds it turns green. The wait is random so you cannot time it by rhythm. Click, tap or press Space as soon as you see the green.",
      "The clock starts at the frame the green is drawn, not the moment the page asked for it, and stops at the timestamp of your press. That keeps the page’s own delays out of the result.",
      "Clicking before the green, or within 100 ms of it, counts as too soon. Visual reaction takes longer than that, so a faster press is a guess. The round is repeated rather than counted.",
      "After five rounds the page shows your median, best and average. The median is the fairest single number, because one slow round from a blink does not pull it off."
    ],
    "steps": [
      "Sit comfortably with a finger on the mouse button or Space bar.",
      "Click the panel to start the first round.",
      "Wait for the green, then click as fast as you can.",
      "Repeat for five rounds and read your median."
    ],
    "tips": [
      "Use the same mouse and screen when comparing results. Each adds its own delay.",
      "A wired mouse and a high refresh rate screen give lower numbers than a wireless mouse on a 60 Hz screen, even for the same person.",
      "Do a few warm-up sets. Most people improve over the first couple of tries.",
      "Tiredness and caffeine both move the number. Test at the same time of day to compare."
    ],
    "faqs": [
      {
        "q": "What is a good reaction time?",
        "a": "Most people score between 200 and 300 ms on a test like this, with a median around 250 ms. Under 200 ms is quick. Results also depend on your screen and mouse, so compare on the same setup."
      },
      {
        "q": "Why is my reaction time different on my phone?",
        "a": "Touch screens and phone displays add their own delays, and they differ from a mouse and monitor. Each setup has its own baseline."
      },
      {
        "q": "Why did it say too soon?",
        "a": "Because you pressed before the panel turned green, or within 100 ms of it. Reacting to a colour takes longer than 100 ms, so a press that fast is counted as a guess and the round is repeated."
      },
      {
        "q": "Is my score saved?",
        "a": "No. Results stay on the page until you leave it. Nothing is stored or sent."
      }
    ]
  },
  "article": {
    "heading": "What a reaction time test measures, and what it cannot",
    "paragraphs": [
      "A simple reaction time test measures how long it takes to respond to a signal you are waiting for. You see the colour change, your brain decides it has happened, and your finger presses. For most people that whole chain takes between 200 and 300 milliseconds, with the decision taking most of it. Sprinters on a starting gun and gamers on a flash are trained to bring it down, but even they rarely go much below 150 ms.",
      "The number on this page includes more than you. A display takes time to draw the green after the browser asks for it, a few milliseconds on a fast gaming monitor and tens of milliseconds on some televisions. A mouse takes time to report a click, from under a millisecond to around ten for some wireless ones. No web page can measure those delays and subtract them, so the honest thing is to say they are there.",
      "The page does keep its own delays out. It starts the clock at the frame the green is drawn rather than when the code asked for the change, and it stops the clock at the timestamp the browser attaches to your press, not when the page gets round to handling it. That removes the part of the delay that belongs to the website.",
      "Five rounds and a median make the result steadier. Any single round can be slow because you blinked or looked away. The median is the middle value, so one bad round does not move it, while the average is shown too for comparison. Your best round is the one most likely to include a bit of luck.",
      "The useful comparisons are like with like: yourself on the same setup over time, or two people taking turns on the same computer. Comparing your score on a phone with a friend’s on a gaming PC mostly compares the two devices. Within one setup, a change of 20 ms or more is real."
    ]
  }
};

export default copy;
