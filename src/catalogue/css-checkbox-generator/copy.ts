import type { ToolCopy } from '../types';

/** CSS Checkbox Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "CSS Checkbox Generator: Custom, Accessible Checkbox | YappyKit",
  "seoDescription": "Style a custom checkbox in HTML and CSS that stays a native checkbox: pick the colour, size, corners and mark (tick, cross or dot) and copy the code.",
  "heroTitle": "CSS checkbox generator",
  "heroNote": "Choose a colour, size, corner radius and mark, and copy a custom checkbox in HTML and CSS. It stays a real checkbox, so keyboard, forms and screen readers keep working.",
  "content": {
    "howItWorks": [
      "The browser's own checkbox is hard to style, so the usual approach is to remove its drawing with appearance: none and draw a new one. The input stays a native checkbox, which means clicking the label, pressing Space and submitting a form all keep working.",
      "The box is the input itself, with your border colour, size and corner radius. When it is checked it fills with the colour, and a ::before element draws the mark in white: a tick, a cross or a dot. The mark is shaped with clip-path, so it scales with the box.",
      "The tool checks two contrasts: the white mark against the fill, and the box edge against a white page. Both should be at least 3:1 so the checkbox can be seen and its state read.",
      "The code includes a focus ring for keyboard users, a disabled style shown in the preview, and a reduced-motion rule that removes the small scaling animation for people who prefer less movement."
    ],
    "steps": [
      "Choose the mark: tick, cross or dot.",
      "Set the colour, size and corner radius.",
      "Type the label text.",
      "Copy the HTML and CSS, and try the checkboxes in the preview."
    ],
    "tips": [
      "Keep the box at least 16 pixels, and make the label clickable too, so it is easy to hit on a phone.",
      "A radius of about a quarter of the size gives a soft square; half the size makes a circle.",
      "Do not remove the focus ring. Keyboard users need it to see where they are.",
      "For a group of checkboxes, wrap them in a fieldset with a legend."
    ],
    "faqs": [
      {
        "q": "How do I style a checkbox with CSS?",
        "a": "Set appearance: none on the input to remove the browser's drawing, then give it a border, size and radius. Use :checked to fill it and a ::before pseudo-element to draw the mark."
      },
      {
        "q": "Will a custom checkbox still work in forms?",
        "a": "Yes. It is still an input of type checkbox, so it submits its value, responds to its label and works with the keyboard, exactly like an unstyled one."
      },
      {
        "q": "Why use clip-path for the tick?",
        "a": "A clip-path mark is drawn by CSS, scales with the box and takes any colour. It avoids images and icon fonts, and works in all current browsers."
      },
      {
        "q": "How do I show an indeterminate state?",
        "a": "Set the input's indeterminate property in JavaScript and add a rule for :indeterminate, for example a short horizontal bar instead of the tick."
      }
    ]
  },
  "article": {
    "heading": "Custom checkboxes without losing what checkboxes do",
    "paragraphs": [
      "The default checkbox looks different in every browser and ignores most CSS, which is why designers so often replace it. The common mistake is to hide the real checkbox and draw a fake one with a div or span. That fake looks right but cannot be focused, toggled with the keyboard or understood by a screen reader unless a lot of extra work is done.",
      "Modern CSS makes the replacement unnecessary. appearance: none tells the browser to stop drawing the checkbox, leaving an input that can be styled like any element: border, background, size and radius. Everything else about it is unchanged, so it is still focusable, still toggles with Space, still answers to its label and still submits with a form.",
      "The mark is drawn with a ::before pseudo-element inside the input. It is shaped with clip-path, a polygon for the tick and the cross and a circle for the dot, and kept at scale zero until the input is :checked, when it grows to full size. Because the input is set to display: grid with its content centred, the mark always sits in the middle whatever the size.",
      "Visibility needs care. The box edge must stand out from the page so people can find it, and the mark must stand out from the fill so they can tell it is checked. WCAG asks for 3:1 for such parts of controls, which is what the two readouts check. A focus ring in the same colour, offset from the box, shows keyboard users where they are.",
      "States beyond checked are worth styling too. Disabled checkboxes here are drawn at half opacity with a not-allowed cursor. If you need an indeterminate state, for a \"select all\" box when only some items are selected, set the property from JavaScript and add a rule for :indeterminate in the same pattern."
    ]
  }
};

export default copy;
