import type { ToolCopy } from '../types';

/** CSS Loader Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "CSS Loader Generator: Spinners in Pure CSS | YappyKit",
  "seoDescription": "Make a loading spinner in plain HTML and CSS: ring, dots, bars or pulse, in your colour and size. Accessible, with a reduced-motion fallback. Copy the code.",
  "heroTitle": "CSS loader generator",
  "heroNote": "Pick a spinner style, colour, size and speed, and copy the HTML and CSS. Every loader is announced to screen readers and calms down for people who prefer reduced motion.",
  "content": {
    "howItWorks": [
      "Choose from five styles: a spinning ring, two spinning arcs, three bouncing dots, four bars and a pulse. Set the colour, the size in pixels and the time one cycle takes. The preview shows the loader exactly as the code will draw it.",
      "The code is plain HTML and CSS, with no JavaScript and no images. Paste it into a page and the loader runs. Each part is sized from your choices, so the ring's thickness, the gap between dots and the bar widths all stay in proportion.",
      "Every loader has role=\"status\" and a visually hidden \"Loading…\" label, so screen reader users know something is happening. Without that, a spinner is silent to them.",
      "People who turn on reduced motion in their system settings see a slow fade instead of spinning or bouncing, through a prefers-reduced-motion media query included in the CSS."
    ],
    "steps": [
      "Choose a style.",
      "Set the colour, size and speed.",
      "Check the preview on the light and dark backgrounds.",
      "Copy the HTML and CSS into your page."
    ],
    "tips": [
      "Show a loader only when waiting takes longer than about half a second. A flash of spinner on a fast response feels slower.",
      "Change \"Loading…\" in the HTML to say what is loading, such as \"Loading results\".",
      "One cycle of about a second feels calm. Much faster looks frantic.",
      "Make sure the colour has enough contrast against the background it sits on."
    ],
    "faqs": [
      {
        "q": "How do I make a loading spinner with CSS?",
        "a": "A common way is a circle with a thick border where one side is coloured differently, rotated forever with a keyframe animation. This tool writes that and four other styles for you."
      },
      {
        "q": "Are CSS loaders accessible?",
        "a": "Only if they are announced. These include role=\"status\" and hidden \"Loading…\" text for screen readers, and a reduced-motion version for people sensitive to movement."
      },
      {
        "q": "Do I need JavaScript?",
        "a": "Not for the loader itself. You need a little JavaScript to show it while something loads and hide it afterwards, usually by adding or removing it from the page."
      },
      {
        "q": "Can I change the colour later?",
        "a": "Yes. The colour appears in the CSS as a normal value, so you can replace it with a CSS variable from your own theme."
      }
    ]
  },
  "article": {
    "heading": "Loading indicators that everyone can perceive",
    "paragraphs": [
      "A loading indicator tells people that the page has heard them and is working. Without one, a slow response looks like a broken button, and people click again or leave. A small animation is enough, and CSS can draw one with nothing but a few elements and a keyframe rule.",
      "The ring is the most familiar: a circle drawn with a border, one side of it in a stronger colour, spinning forever. Dots and bars move in a staggered rhythm by giving each piece the same animation with a different delay. A pulse grows and fades. All five here use transform and opacity, which browsers can animate smoothly without redrawing the page.",
      "Animation alone does not reach everyone. A screen reader cannot see a spinning circle, so these loaders sit in an element with role=\"status\", which screen readers announce, and include the word \"Loading…\" in text that is hidden visually but still read out. Changing that text to describe what is loading makes it even more useful.",
      "Some people get dizzy or unwell from motion on screen and ask their system to reduce it. The prefers-reduced-motion media query lets a page respect that. Here it swaps the spin or bounce for a slow fade, which still shows that something is happening without the movement.",
      "Timing matters as much as looks. If a response usually arrives in a few hundred milliseconds, showing a spinner at once creates a distracting flash. A common pattern is to wait about half a second before showing it. For long waits, a progress bar with real progress, or text saying what is happening, tells people more than a spinner can. Finally, test the loader on the background it will really sit on. A colour that is clear on white can vanish on a dark panel, and the light and dark preview backgrounds above are there to catch that before it ships."
    ]
  }
};

export default copy;
