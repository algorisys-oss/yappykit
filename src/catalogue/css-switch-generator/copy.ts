import type { ToolCopy } from '../types';

/** CSS Toggle Switch Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "CSS Toggle Switch Generator: Accessible On/Off Switch | YappyKit",
  "seoDescription": "Make a toggle switch in HTML and CSS that is a real checkbox underneath: keyboard, forms and screen readers just work. Pick colours and size, copy the code.",
  "heroTitle": "CSS toggle switch generator",
  "heroNote": "Choose the on and off colours, the knob and the size, and copy an accessible toggle switch in HTML and CSS. Try it in the preview: it is a real checkbox, so it works with the keyboard.",
  "content": {
    "howItWorks": [
      "The switch is an ordinary checkbox with role=\"switch\" and its own look. appearance: none removes the browser's checkbox drawing, the input itself becomes the track, and a ::before element becomes the sliding knob.",
      "Because it is still a checkbox, everything a checkbox does keeps working: clicking the label toggles it, Space toggles it from the keyboard, it sends a value with a form, and screen readers announce it as a switch that is on or off.",
      "Pick colours for on, off and the knob. The tool checks the contrast between the knob and each track colour, because a knob that blends into its track is hard to see. Width and height are linked so the knob always has room to move.",
      "The code includes a visible focus ring for keyboard users, a disabled style and a reduced-motion rule that turns off the sliding animation for people who prefer less movement."
    ],
    "steps": [
      "Choose the on, off and knob colours.",
      "Set the width and height.",
      "Type the label text.",
      "Copy the HTML and CSS, and click the preview to try it."
    ],
    "tips": [
      "Use a switch for settings that take effect at once, such as turning notifications on. For choices submitted with a form, a plain checkbox is clearer.",
      "Always give the switch a visible label that names the setting.",
      "Aim for at least 3:1 contrast between the knob and the track in both states.",
      "Add the checked attribute to the input to make it start switched on."
    ],
    "faqs": [
      {
        "q": "How do I make a toggle switch in CSS?",
        "a": "Style a checkbox: remove its default look with appearance: none, give it a rounded background for the track, draw the knob with ::before, and move the knob with transform when the input is :checked."
      },
      {
        "q": "Is a CSS toggle switch accessible?",
        "a": "It is when it is built on a real checkbox with role=\"switch\" and a label, as this one is. It then works with the keyboard and is announced correctly. Switches built from plain divs need extra JavaScript to reach the same level."
      },
      {
        "q": "How do I read its value in JavaScript?",
        "a": "It is a checkbox, so read the input's checked property, or listen for its change event."
      },
      {
        "q": "Should I use a switch or a checkbox?",
        "a": "Use a switch when the change happens immediately, like a light switch. Use a checkbox when the choice is part of a form that is submitted later."
      }
    ]
  },
  "article": {
    "heading": "Toggle switches that behave like real controls",
    "paragraphs": [
      "Toggle switches came to the web from phones, where they mean \"this setting is on or off, and changing it takes effect now\". They are clearer than checkboxes for that job, because the sliding knob shows the state at a glance. The risk is that many switches on the web are built from plain elements that look right but do not work with a keyboard or a screen reader.",
      "The reliable way is to start from a checkbox, which already has all the behaviour: focus, keyboard toggling with Space, label clicks, form submission and an accessible name. Adding role=\"switch\" tells assistive technology to announce it as a switch, on or off, instead of a checkbox, checked or not. Only the appearance changes.",
      "appearance: none switches off the browser's own drawing of the checkbox, which leaves an empty box that CSS can style freely. Here the input becomes the rounded track, and its ::before pseudo-element becomes the knob. When the input is :checked, the track changes colour and the knob slides across with a transform.",
      "Contrast matters more than it seems. The knob has to stand out from the track in both states, and the on state should not depend on colour alone, which the knob position already solves. A visible focus ring is essential for keyboard users, since without it they cannot tell which control they are on.",
      "Motion should respect preferences. The slide is short, but people who ask their system to reduce motion get the change without the animation, through a prefers-reduced-motion media query. And a disabled state, drawn at half opacity with a not-allowed cursor, makes it clear when a switch cannot be changed. Finally, give every switch a label that names the setting rather than the action, such as \"Notifications\" rather than \"Turn on notifications\", so the on and off states read correctly."
    ]
  }
};

export default copy;
