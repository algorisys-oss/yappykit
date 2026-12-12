import type { ToolCopy } from '../types';

/** Fisheye Filter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Fisheye Filter: Bulge or Pinch a Photo Online | YappyKit",
  "seoDescription": "Add a fisheye lens bulge to a photo, or pinch it inwards, with a strength you choose. Full-size download in the same format. Nothing is uploaded.",
  "heroTitle": "Fisheye filter",
  "heroNote": "Bulge the middle of a photo like a fisheye lens or a door viewer, or pinch it inwards. Choose a strength and download the full-size result. Your photo stays on your device.",
  "content": {
    "howItWorks": [
      "The lens is a circle centred on the photo, as wide as its shorter side. Inside it, the picture is magnified towards the middle, so the centre swells and straight lines curve outwards. Outside the circle nothing moves, and at the rim the effect fades to nothing, so there is no hard edge.",
      "Strength sets how much the middle bulges. A gentle bulge looks like a wide door viewer; a strong one like a fisheye lens; the strongest balloons the centre out, which is popular for funny faces. Negative strength does the opposite and pinches the middle inwards.",
      "Each output pixel is sampled smoothly from the photo, blending neighbouring pixels, so the magnified part does not turn blocky at moderate strengths.",
      "The effect runs in a background worker on your device. The download is full size, in the same format as your file where the browser can write it."
    ],
    "steps": [
      "Pick, paste or drop a photo.",
      "Choose a look, such as Fisheye or Pinch.",
      "Fine-tune the strength if you want.",
      "Download the result."
    ],
    "tips": [
      "Crop the photo first so the subject is in the middle: the lens is always centred.",
      "A square photo uses the whole frame as the lens.",
      "Very strong bulges magnify a small area, so use a sharp, high-resolution photo.",
      "A light pinch can make a wide scene look like a miniature."
    ],
    "faqs": [
      {
        "q": "How do I add a fisheye effect to a photo?",
        "a": "Open the photo here, choose Fisheye, and download. You can also choose a gentler or stronger bulge, or set the exact strength with the fine-tune slider."
      },
      {
        "q": "Is this the same as a real fisheye lens?",
        "a": "It gives a similar look: a magnified centre and lines that curve outwards. A real fisheye lens also captures a much wider field of view, which a filter on an existing photo cannot add."
      },
      {
        "q": "Can I pinch instead of bulge?",
        "a": "Yes. Choose Pinch, or set the strength below zero, to squeeze the middle of the photo inwards."
      },
      {
        "q": "Will the photo lose quality?",
        "a": "The bulged part is enlarged from fewer pixels, so it becomes softer the stronger the effect. The rest of the photo is unchanged."
      }
    ]
  },
  "article": {
    "heading": "Bulge, pinch and the fisheye look",
    "paragraphs": [
      "A fisheye lens is an ultra-wide lens that bends straight lines into curves so it can fit a huge field of view onto the frame. Its look, a swollen centre with the edges curving away, became a style of its own in skateboarding videos, music videos, album covers and selfies. A door viewer, the small lens in a front door, gives a similar bulge.",
      "A filter applied to a finished photo cannot add the extra field of view a real lens captures, but it can recreate the distortion. This tool does that with a simple rule. Inside a circle centred on the photo, each pixel at some distance from the centre shows what was originally closer to the centre. Pulling everything inwards like this magnifies the middle, and because the rule leaves the rim of the circle in place, the effect blends smoothly into the untouched area outside.",
      "The strength controls how fast the sampling distance shrinks towards the middle. At zero nothing changes. At moderate values the centre swells by a noticeable amount; at high values a small central area fills most of the lens, which is why the strongest preset is a favourite for comic faces. Negative strength reverses the rule, so each pixel shows what was farther out, and the middle pinches inwards instead.",
      "Magnifying means showing fewer original pixels over a larger area, so the centre gets softer as the strength goes up. Each output pixel blends the four nearest source pixels, which keeps edges smooth instead of blocky. Starting from a large, sharp photo leaves the most detail for the lens to enlarge.",
      "Because the lens is always centred, framing matters. Cropping the photo so the face or object of interest is in the middle, ideally to a square, lets the lens use the whole frame. The rest of the picture outside the circle is left exactly as it was."
    ]
  }
};

export default copy;
