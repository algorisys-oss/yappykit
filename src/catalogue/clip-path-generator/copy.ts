import type { ToolCopy } from '../types';

/** CSS Clip Path Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "CSS Clip Path Generator: Draw Polygon Shapes | YappyKit",
  "seoDescription": "Cut an element into any shape with CSS clip-path. Start from a triangle, hexagon, star or arrow, drag the corners, add more, and copy the polygon().",
  "heroTitle": "CSS clip-path generator",
  "heroNote": "Pick a shape, drag its corners to adjust it, add or remove corners, and copy the clip-path polygon() for your CSS. The preview shows the shape cut from a real element.",
  "content": {
    "howItWorks": [
      "clip-path cuts an element to a shape: anything outside the shape is hidden, including the background, border and content. A polygon is a list of corner points, each given as a percentage of the element's width and height, so the shape scales with the element.",
      "Start from one of twelve shapes, such as a triangle, hexagon, star, arrow or speech bubble, then drag the corners on the editor. Each corner can also be focused and moved with the arrow keys, one percent at a time or five with Shift held.",
      "Add a corner puts a new point in the middle of the longest edge, so nothing changes until you drag it. Remove the last corner takes one away, down to the three a polygon needs.",
      "The preview applies the CSS to a gradient square on a checked background, so you can see exactly what is kept and what is cut away. Values are rounded to one decimal place."
    ],
    "steps": [
      "Choose a starting shape.",
      "Drag the corners until the shape is right.",
      "Add or remove corners if you need more detail.",
      "Copy the clip-path line into your CSS."
    ],
    "tips": [
      "Percentages keep the shape in proportion when the element is resized.",
      "clip-path also clips shadows. To show a shadow around a clipped shape, put filter: drop-shadow() on a parent element.",
      "Clipped areas do not receive clicks, which is useful for shaped buttons.",
      "clip-path can be animated between two polygons with the same number of corners."
    ],
    "faqs": [
      {
        "q": "What is clip-path in CSS?",
        "a": "It is a property that shows only the part of an element inside a shape. The rest is hidden, as if cut away. polygon() makes the shape from a list of points, and circle(), ellipse() and inset() make simpler shapes."
      },
      {
        "q": "Is clip-path supported in all browsers?",
        "a": "Yes, clip-path with polygon() works in all current browsers, including Safari on iPhone. Very old versions of Safari needed a -webkit- prefix."
      },
      {
        "q": "Why did my box-shadow disappear?",
        "a": "clip-path cuts away everything outside the shape, including box-shadow. Wrap the element in a parent and give the parent filter: drop-shadow() to get a shadow that follows the shape."
      },
      {
        "q": "Can I animate clip-path?",
        "a": "Yes. A transition between two polygon() values animates smoothly as long as both have the same number of points."
      }
    ]
  },
  "article": {
    "heading": "Cutting elements into shapes with clip-path",
    "paragraphs": [
      "Web pages are made of rectangles, and for a long time any other shape meant an image. clip-path changed that. It tells the browser to draw only the part of an element that falls inside a shape, so a plain div with a background can become a hexagon, a ribbon, an arrow or a speech bubble, and still hold text and react to the mouse.",
      "The most flexible form is polygon(), a list of corner points joined by straight lines. Each point is two values, how far across and how far down, usually in percentages of the element's box. Because they are relative, the same polygon works on a small icon and on a full-width banner. The browser closes the shape by joining the last point back to the first.",
      "The order of the points matters. They should go around the shape in one direction, clockwise or anticlockwise. If the outline crosses itself, the browser still fills it, but the result is rarely what was intended. Starting from a preset and moving its corners, rather than adding points at random, keeps the outline clean.",
      "Clipping is more than decoration. Clicks and taps only land inside the visible shape, so a triangular or circular button is exactly as large as it looks. Clip paths can also be animated: a transition between two polygons with the same number of points morphs one shape into the other, a common effect for image reveals and menu buttons.",
      "There are a few things to know. Anything outside the shape is cut, including box-shadow and outline, so a focus outline on a clipped element may vanish and needs another treatment. Shadows that follow the shape come from filter: drop-shadow() on a wrapping element. And text inside a clipped box is not reflowed to fit the shape, so leave enough padding that no words are cut off."
    ]
  }
};

export default copy;
