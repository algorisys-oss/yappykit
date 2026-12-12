import type { ToolCopy } from '../types';

/** CSS Cubic Bezier Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "CSS Cubic Bezier Generator: Easing Curve Editor | YappyKit",
  "seoDescription": "Shape a CSS easing curve by dragging two handles, watch it run beside linear, and copy the cubic-bezier() value. Presets for ease, back and expo.",
  "heroTitle": "CSS cubic-bezier generator",
  "heroNote": "Drag the two handles to shape an easing curve, watch a ball move with it beside a linear one, and copy the cubic-bezier() value for your transition or animation.",
  "content": {
    "howItWorks": [
      "An easing curve describes how an animation moves over time. The horizontal axis is time, from start to finish, and the vertical axis is progress. A straight diagonal line is linear: the same speed throughout. A curve that starts flat and ends steep starts slowly and speeds up.",
      "CSS describes the curve with cubic-bezier() and four numbers: the positions of the two handles. Drag them on the graph, or focus one and use the arrow keys (hold Shift for bigger steps). The exact values are below the graph if you want to type them.",
      "The first handle's x and the second's must stay between 0 and 1, because time cannot run backwards, so the tool keeps them there. The y values can go outside, which is how a curve overshoots its target and settles back, like a spring.",
      "The preview runs your curve and a linear one side by side over the duration you choose. When your curve matches a CSS keyword such as ease or ease-in-out, the code uses the keyword."
    ],
    "steps": [
      "Pick a preset close to the feel you want, or start from ease.",
      "Drag the red and green handles to reshape the curve.",
      "Watch the ball in the preview and adjust the duration.",
      "Copy the CSS and paste it into your transition or animation."
    ],
    "tips": [
      "Elements entering the screen usually feel best with ease-out: fast at first, gentle at the end.",
      "Elements leaving can use ease-in, so they speed up as they go.",
      "Overshoot curves (back) feel playful. Use them on small things like buttons, not on large panels.",
      "Keep interface animations short, around 150 to 300 milliseconds."
    ],
    "faqs": [
      {
        "q": "What is cubic-bezier in CSS?",
        "a": "It is a timing function that controls how a transition or animation progresses over time. The four numbers are the x and y positions of two control points that shape the curve between the start (0, 0) and the end (1, 1)."
      },
      {
        "q": "Why can x not go below 0 or above 1?",
        "a": "The x axis is time. A curve whose handles went outside 0 to 1 on x could go backwards in time, which CSS does not allow, so browsers reject those values."
      },
      {
        "q": "How do I make an animation overshoot?",
        "a": "Drag a handle above the top of the box (y greater than 1) or below the bottom (y less than 0). The animation then goes past its end value and comes back. The back presets do this."
      },
      {
        "q": "Which easing should I use for UI animations?",
        "a": "Ease-out suits most entrances and ease-in suits exits. Ease-in-out works for things that move from one place to another on screen. Linear suits only continuous motion such as spinners."
      }
    ]
  },
  "article": {
    "heading": "Easing curves: why motion needs them, and how cubic-bezier works",
    "paragraphs": [
      "Nothing in the physical world starts or stops instantly. A drawer slides out quickly and slows as it reaches the end; a ball dropped from a table speeds up as it falls. Animations that move at constant speed look mechanical for that reason, and easing curves are how CSS gives motion a more natural feel.",
      "A cubic Bézier curve is defined by four points. In CSS the first is always (0, 0), the start of the animation, and the last is always (1, 1), the end. The two in the middle are the handles you drag, and they pull the curve towards themselves without it passing through them. That is why four numbers are enough to describe any CSS easing.",
      "The keywords are just named curves. ease is cubic-bezier(0.25, 0.1, 0.25, 1), a quick start and a long gentle finish, and it is the default for transitions. ease-in is (0.42, 0, 1, 1), ease-out is (0, 0, 0.58, 1) and ease-in-out is (0.42, 0, 0.58, 1). linear is the straight line. This tool writes the keyword whenever your curve matches one exactly.",
      "Allowing y outside 0 to 1 opens up more expressive motion. A y above 1 means the property briefly goes past its target value, so an element sliding in overshoots and settles, and a y below 0 makes it pull back before it moves. These back curves feel lively, but on large elements they can feel unsettling, so use them sparingly.",
      "Choosing a curve is about meaning as much as looks. Things arriving on screen should decelerate, because that reads as settling into place. Things leaving can accelerate away. Movement between two points on screen often suits ease-in-out. People who set their system to reduce motion should get shorter or no animation, which a prefers-reduced-motion media query provides alongside whatever curve you choose."
    ]
  }
};

export default copy;
