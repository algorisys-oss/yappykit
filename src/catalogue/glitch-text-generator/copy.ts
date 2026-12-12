import type { ToolCopy } from '../types';

/** CSS Glitch Text Effect: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "CSS Glitch Text Effect Generator: Copy the Code | YappyKit",
  "seoDescription": "Make animated glitch text in pure CSS: two coloured echoes sliced and shifted. Pick the text, colours, shift and speed; reduced motion is respected.",
  "heroTitle": "CSS glitch text effect",
  "heroNote": "Type your text, pick two echo colours, and set how far and how fast it glitches. Copy the HTML and CSS: no JavaScript, and it holds still for people who prefer reduced motion.",
  "content": {
    "howItWorks": [
      "The effect layers two copies of the text behind the original, each in its own colour. The copies come from a data-text attribute through CSS content: attr(data-text), so the text is written only once in the HTML.",
      "Each copy is cut into thin horizontal slices with clip-path and nudged sideways on a stepped animation, so slices jump rather than glide. The two copies run at slightly different speeds, which keeps the pattern from repeating too obviously.",
      "Shift sets how far the echoes move, and seconds per loop sets the speed. The text colour and size are included in the code for the preview, and can be changed in your own CSS.",
      "With reduced motion turned on in the system settings, the animation stops and the copies hold still as a gentle colour split, so the heading still looks styled without moving."
    ],
    "steps": [
      "Type the text, up to 40 characters.",
      "Pick the text colour and the two echo colours.",
      "Set the shift, speed and size.",
      "Copy the HTML and CSS into your page."
    ],
    "tips": [
      "Use it on short headings only. Moving text is tiring to read in long lines.",
      "Magenta and cyan echoes on a dark background give the classic look.",
      "A small shift of 2 to 4 pixels looks sharper than a large one.",
      "Change the h1 in the HTML to another element if it is not the main heading."
    ],
    "faqs": [
      {
        "q": "How do you make a glitch text effect in CSS?",
        "a": "Put the text in a data-text attribute and use ::before and ::after with content: attr(data-text) to draw two copies. Colour them differently, clip them into slices with clip-path, and move them with a stepped keyframe animation."
      },
      {
        "q": "Does the glitch effect need JavaScript?",
        "a": "No. It is pure CSS. The only HTML is one element with the text written inside it and in its data-text attribute."
      },
      {
        "q": "Is glitch text accessible?",
        "a": "Screen readers read the text once, because the copies are drawn by CSS. For people sensitive to motion, the code stops the animation when reduced motion is requested. Avoid using it for long text."
      },
      {
        "q": "Why does the effect not show my text?",
        "a": "The data-text attribute must contain the same text as the element. If you change one, change the other, or the echoes will show the old text."
      }
    ]
  },
  "article": {
    "heading": "How the glitch effect works, and when to use it",
    "paragraphs": [
      "The glitch look borrows from broken video and digital artefacts: the picture tears into strips that slip sideways, and the colour channels separate into magenta and cyan fringes. On the web it became popular for game sites, music pages and portfolios that want an edgy, technical feel.",
      "CSS builds it from three copies of the same text. The real text sits on top. Two pseudo-elements, ::before and ::after, draw copies of it from the element's data-text attribute, positioned exactly behind and shifted a few pixels left and right. Each copy has its own colour, which gives the separated-channel fringe even before anything moves.",
      "The tearing comes from clip-path: inset(). Each keyframe shows only a horizontal band of a copy, a different band each time, and moves it slightly. Using steps() as the timing function makes the animation jump between keyframes instead of sliding, which is what makes it look broken rather than smooth. Running the two copies on loops of different length stops the pattern from looking regular.",
      "Movement like this is a real problem for some people. It can trigger dizziness and nausea, and flickering effects can be worse. The code respects the prefers-reduced-motion setting by stopping the animation and leaving a static colour split. The effect is also deliberately kept to one short heading; text that keeps moving is hard for anyone to read.",
      "Screen readers ignore content created with CSS, so the text is read once, from the element itself. That is a good reason to keep the data-text value identical to the visible text: the echoes are decoration, and the real words should always be in the HTML. Used with that restraint, on one short heading against a dark background, it adds energy to a page without getting in the way of reading it. Test it on a phone as well, where large headings wrap and the slices fall differently."
    ]
  }
};

export default copy;
