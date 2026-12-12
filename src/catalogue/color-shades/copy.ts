import type { ToolCopy } from '../types';

/** Color Shades Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Color Shades Generator: 50 to 950 Scale for Tailwind | YappyKit",
  "seoDescription": "Turn one colour into a full 50 to 950 scale, evenly spaced to the eye, with tones and text contrast for each step. Export CSS variables, Tailwind or JSON.",
  "heroTitle": "Color shades generator",
  "heroNote": "Pick one colour and get a full scale of eleven shades from 50 to 950, evenly spaced to the eye, with the text colour that reads on each. Export it as CSS variables, a Tailwind colour or JSON.",
  "content": {
    "howItWorks": [
      "The scale has eleven steps named 50, 100, 200 up to 900 and 950, the naming used by Tailwind and most design systems. 50 is the palest, for backgrounds, and 950 the darkest, for text on light pages.",
      "Each step sits at a set lightness in OKLCH, a colour space built so equal steps look equal to the eye. The hue stays the same, and the strength of the colour is highest in the middle and softer at the pale and dark ends, as hand-made palettes tend to be.",
      "Your colour goes in unchanged at the step nearest its lightness, marked with a star. Each swatch shows whether black or white text reads better on it, and the contrast ratio. Click a swatch to copy its hex value.",
      "Tones show the same colour at the same lightness with less colour, moving toward grey. Export the scale as CSS custom properties, as a colour for a Tailwind config, or as JSON."
    ],
    "steps": [
      "Pick your colour, or type a hex value.",
      "Give the scale a name for the exported code.",
      "Click any swatch to copy it.",
      "Choose CSS variables, Tailwind or JSON and copy the code."
    ],
    "tips": [
      "Use 50 to 200 for backgrounds, 500 to 600 for buttons and links, and 800 to 950 for text.",
      "Check the contrast label before putting text on a swatch: 4.5:1 is the minimum for body text.",
      "Tones make good borders and muted text that still match the brand.",
      "Very bright colours such as yellow lose strength at the dark end; that keeps them in the range screens can show."
    ],
    "faqs": [
      {
        "q": "What is a 50 to 950 colour scale?",
        "a": "It is a set of shades of one colour, named by number from lightest (50) to darkest (950). Tailwind CSS made the naming popular, and many design systems use it so that a shade can be chosen by role, like 100 for backgrounds and 700 for text."
      },
      {
        "q": "Why use OKLCH for the steps?",
        "a": "In OKLCH, equal changes in lightness look equal to people. Scales made by mixing with white and black in RGB bunch up at one end, with several nearly identical pale shades and big jumps in the darks."
      },
      {
        "q": "Is my original colour in the scale?",
        "a": "Yes. It is placed, unchanged, at the step closest to its lightness, and marked with a star."
      },
      {
        "q": "How is this different from the Palette Generator?",
        "a": "The Palette Generator gives a few tints and shades plus colour-wheel harmonies for accents. This tool builds one complete, evenly spaced scale for a design system, with contrast information and exports."
      }
    ]
  },
  "article": {
    "heading": "Building a colour scale that looks even",
    "paragraphs": [
      "A design system rarely uses just one blue. It needs a pale blue for backgrounds, a mid blue for buttons, a darker one for hover states and a very dark one for text, and they all need to feel like the same colour. A numbered scale from 50 to 950 provides that, and naming steps by number lets designers and developers talk about \"blue 600\" without ambiguity.",
      "The simplest way to make such a scale is to mix the colour with white for the light steps and with black for the dark ones. The trouble is that RGB is not how eyes see. Mixing in RGB produces light steps that are almost impossible to tell apart and dark steps that jump suddenly, and blues drift towards purple as they lighten.",
      "OKLCH, the colour space behind CSS oklch(), was designed so that its lightness value matches perceived lightness. This tool places the eleven steps at fixed OKLCH lightness values close to those in Tailwind's own palette, keeps the hue fixed, and shapes the chroma, the strength of colour, so it peaks in the middle of the scale. The result looks evenly spaced, step after step.",
      "Not every colour exists at every lightness on a screen. A very saturated yellow, for example, cannot be dark and still that saturated within sRGB, the colour range most screens show. When a step falls outside that range, the tool lowers its chroma until it fits, rather than changing its hue, so the scale stays recognisably the same colour.",
      "Contrast is what makes a scale usable. Every swatch here shows whether black or white text reads better on it and the ratio, so you can see at once which steps can carry body text at the 4.5:1 WCAG minimum. Tones, the same colour faded towards grey at the same lightness, round out the set for borders, dividers and quiet text."
    ]
  }
};

export default copy;
