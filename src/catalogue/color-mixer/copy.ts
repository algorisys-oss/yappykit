import type { ToolCopy } from '../types';

/** Color Mixer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Color Mixer: Blend Colours by Amount, Get Hex & CSS | YappyKit",
  "seoDescription": "Mix two to five colours in chosen amounts and get the hex, RGB and CSS color-mix() for the result. Blend in OKLab, as the eye sees it, or plain RGB.",
  "heroTitle": "Color mixer",
  "heroNote": "Add two to five colours, set how much of each goes in, and get the mixed colour as hex and RGB, with the CSS color-mix() that gives the same result.",
  "content": {
    "howItWorks": [
      "Each colour has an amount from 0 to 100. The amounts are relative, so 50 and 50 is an even mix, the same as 1 and 1, and the share of each is shown beside its slider. A colour with an amount of 0 is left out.",
      "Mix like the eye sees it blends in OKLab, a colour space built around human vision. The middle of two bright colours stays bright, and lightness changes evenly. Plain RGB average blends the red, green and blue values directly, which is what most simple tools do, and the middle of two bright colours often comes out dark and muddy.",
      "The result shows as a large swatch with its hex and RGB values, above a bar showing the share of each colour. The CSS line gives the same mix with color-mix(), nested when there are more than two colours, so the browser can compute it from your own variables.",
      "This mixes colours the way screens and light do. Paint mixes differently, because pigments absorb light: blue and yellow paint make green, while here they make a grey or a pale blue."
    ],
    "steps": [
      "Pick the first two colours.",
      "Set how much of each to use, and add more colours if you need them.",
      "Choose how to mix: as the eye sees it, or plain RGB.",
      "Copy the hex value or the CSS color-mix()."
    ],
    "tips": [
      "Use the OKLab mix for gradients and in-between brand colours: it avoids the grey dip in the middle.",
      "A little black or white mixed in makes a quick shade or tint.",
      "color-mix() works in all current browsers, so you can mix CSS variables directly.",
      "To match a paint mix, choose the colours from the mixed paint instead: screens cannot predict pigment."
    ],
    "faqs": [
      {
        "q": "How do I mix two colours online?",
        "a": "Pick the two colours, set the amount of each, and the mixed colour appears below with its hex code. Add up to three more colours for more complex mixes."
      },
      {
        "q": "What is the difference between OKLab and RGB mixing?",
        "a": "RGB mixing averages the red, green and blue numbers, which often gives dull, dark midpoints between bright colours. OKLab averages lightness and colour as people perceive them, so the midpoint looks like a natural blend."
      },
      {
        "q": "Why do blue and yellow not make green?",
        "a": "Because this mixes light, not paint. Paint pigments absorb parts of the light, and blue and yellow pigments together absorb everything but green. Mixing blue and yellow light gives grey or a pale tint instead."
      },
      {
        "q": "How do I use the CSS color-mix() value?",
        "a": "Paste it wherever a colour is expected in CSS, such as background or color. Replace the hex values with your own variables to mix theme colours in the browser."
      }
    ]
  },
  "article": {
    "heading": "How screens mix colour, and why the method matters",
    "paragraphs": [
      "Mixing colours on a screen sounds simple: take two colours and find the one in between. The answer depends on how \"in between\" is measured. Colours on a screen are stored as three numbers, red, green and blue, and the most obvious method is to average each number. That is what CSS color-mix() does in the srgb space, and what most simple colour tools do.",
      "The catch is that those numbers do not track how bright a colour looks. Averaging pure red and pure green in RGB gives #808000, a dark olive, even though both starting colours are bright. Gradients between saturated colours made this way have a dull, greyish band in the middle, a problem designers have worked around for years.",
      "OKLab was designed to fix that. Published in 2020 by Björn Ottosson and now part of CSS, it describes colour as perceived lightness plus two axes of colour, built so that equal distances look equally different. Averaging in OKLab keeps the midpoint of red and green a bright yellow-orange, and makes lightness change evenly across a mix. It is the better default for most design work.",
      "Neither method behaves like paint. Paint mixes by subtraction: each pigment absorbs some wavelengths, and a mix absorbs what both absorb. Blue and yellow paint leave mostly green light to reflect. Screens add light instead, so the same two colours give a grey or a soft blue. Predicting real paint needs a model of each pigment, which a colour value alone does not contain.",
      "CSS can now do the mixing itself. color-mix() takes two colours, a space and the percentages, and modern browsers compute the result. For three or more colours the calls are nested, each step carrying the combined share of the colours before it. Using the CSS form with your own custom properties keeps a mix in step with your theme when its colours change."
    ]
  }
};

export default copy;
