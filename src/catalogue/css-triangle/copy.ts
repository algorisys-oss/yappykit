import type { ToolCopy } from '../types';

/** CSS Triangle Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "CSS Triangle Generator: Borders or clip-path | YappyKit",
  "seoDescription": "Make a pure CSS triangle pointing in any of eight directions, at any size and colour, with the classic border method or clip-path. Copy the CSS.",
  "heroTitle": "CSS triangle generator",
  "heroNote": "Choose a direction, size and colour, and copy the CSS for a triangle made with borders or with clip-path. The preview shows it at its real size.",
  "content": {
    "howItWorks": [
      "The classic CSS triangle is an element with no width or height and thick borders. Where two borders meet they are cut at an angle, so making three of them transparent and one coloured leaves a triangle. It needs no image and works in every browser.",
      "The clip-path method uses a normal box with a size and a background, and cuts it to a triangle with polygon(). Because it is a real box, it can have a gradient or an image as its fill and can be animated. All current browsers support it.",
      "Choose from eight directions: up, down, left, right and the four corners. Width and height are set separately, so a triangle can be wide and flat or tall and narrow.",
      "Switching method keeps the size, so you can compare the two kinds of CSS for the same shape."
    ],
    "steps": [
      "Choose which way the triangle points.",
      "Set its width, height and colour.",
      "Choose borders or clip-path.",
      "Copy the CSS onto an empty element, or into a ::before or ::after rule."
    ],
    "tips": [
      "Triangles for tooltips and speech bubbles are usually made with ::before or ::after, so no extra HTML is needed.",
      "Border triangles cannot have a gradient fill; clip-path ones can.",
      "For a triangle with an outline, layer two border triangles, one slightly larger, or use an SVG.",
      "Use rem instead of px if the triangle should grow with the text size."
    ],
    "faqs": [
      {
        "q": "How do you make a triangle in CSS?",
        "a": "Give an element zero width and height, then set borders: transparent on two sides and coloured on the side opposite the point. For example, an upward triangle has transparent left and right borders and a coloured bottom border."
      },
      {
        "q": "Should I use borders or clip-path?",
        "a": "Borders work everywhere and are the usual choice for small arrows on tooltips. clip-path is better when the triangle needs a gradient or image fill, or will be animated, and is supported in all current browsers."
      },
      {
        "q": "How do I add a triangle to a tooltip?",
        "a": "Put the triangle CSS in a ::before or ::after rule on the tooltip, add content: \"\", and position it absolutely at the edge of the tooltip where the arrow should point."
      },
      {
        "q": "Why is my border triangle the wrong size?",
        "a": "With the border method, the size comes from the border widths, not from width and height. Half the base goes on each transparent side, and the full height goes on the coloured side."
      }
    ]
  },
  "article": {
    "heading": "How a box with no size becomes a triangle",
    "paragraphs": [
      "Borders in CSS do not meet at square corners. Where the top border meets the left border, the browser joins them with a diagonal line, which is easy to see if the two borders have different colours. Shrink the box to zero width and height and each border becomes a triangle of its own, all four meeting at the centre.",
      "Making three of those borders transparent leaves just one visible, and that is the CSS triangle. For an upward triangle, the bottom border is coloured and the left and right borders are transparent. The bottom border's thickness sets the height, and the two side borders, each half the base, set the width. The top border is left out entirely.",
      "Corner triangles use only two borders. A triangle in the top-left corner is a coloured top border with a transparent right border, so the diagonal runs from top right to bottom left. These are handy for ribbons and folded-corner effects.",
      "The border method has limits. The triangle can only be one solid colour, it has no real size for layout, and adding an outline means stacking two triangles. clip-path avoids all of that: it takes a normal box with a width, height and background, and cuts it to a polygon of three points. The fill can be a gradient or an image, and the shape can transition smoothly.",
      "Both methods are widely used. Small arrows on tooltips, dropdowns and speech bubbles are usually border triangles in a ::before or ::after rule, because they are tiny, simple and need no extra markup. Decorative shapes, section dividers and anything with a gradient are easier with clip-path. This tool writes either, for the same size and direction. Whichever you choose, the triangle is drawn by the browser, so it stays sharp at any zoom level and on high-resolution screens, which a small image would not. Change the colour in the CSS later and nothing else needs to be redrawn."
    ]
  }
};

export default copy;
