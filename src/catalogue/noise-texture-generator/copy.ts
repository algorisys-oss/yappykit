import type { ToolCopy } from '../types';

/** Noise Texture Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Noise Texture Generator: Grain PNG and CSS Noise | YappyKit',
  seoDescription:
    'Make a fine grain, film or paper noise texture in any colour and strength. Download a seamless PNG tile or copy the CSS, an SVG noise data URI.',
  heroTitle: 'Noise Texture Generator',
  heroNote:
    'Choose a grain, its strength and colour, and get a seamless PNG tile or a CSS background to paste. The texture is drawn by your browser; nothing is uploaded.',
  content: {
    howItWorks: [
      'The texture is an SVG with one filter. feTurbulence makes fractal noise, and a colour matrix turns that noise into specks of a single colour whose opacity follows the noise, scaled by the strength.',
      'Fine grain uses a high frequency for tiny specks, film a lower one for larger clumps, and paper a very low frequency with more octaves, which gives soft mottling with fine detail over it.',
      'With Repeat without seams ticked, the filter stitches the tile edges so the right side meets the left and the bottom meets the top. The CSS repeats the tile at its own size.',
      'The CSS snippet carries the SVG as a data URI, so there is no file to host. The PNG is the same SVG painted onto a canvas by your browser, so the two match.',
    ],
    steps: [
      'Choose Fine grain, Film or Paper.',
      'Set the strength and the grain colour. Tick the background option to paint a colour under the grain.',
      'Set the tile size and leave Repeat without seams ticked.',
      'Copy the CSS, or press Download PNG for a single tile.',
    ],
    tips: [
      'Grain works best faint. Between 15% and 40% adds texture without looking dirty.',
      'Leave the background off and layer the CSS over a gradient: background-image takes several layers, so put the noise first.',
      'Black grain darkens a surface and white grain lightens it. On a dark background, try white at a low strength.',
      'Grain breaks up the visible bands in a smooth gradient on large screens, as well as adding texture.',
    ],
    faqs: [
      {
        q: 'Is this a CSS noise generator?',
        a: 'Yes. The CSS it writes needs no image file: the noise is an SVG filter inside a data URI, which every current browser draws.',
      },
      {
        q: 'Will the PNG look exactly like the CSS?',
        a: 'In the same browser, yes, because the PNG is that SVG painted by the browser. Different browsers render feTurbulence with small differences, so the CSS can vary slightly between them; the PNG is fixed once made.',
      },
      {
        q: 'How large can a tile be?',
        a: 'From 16 to 1,024 pixels. A bigger tile only repeats less often, and noise has no pattern for the eye to catch, so 256 pixels is plenty for most uses.',
      },
      {
        q: 'Does the texture cost performance?',
        a: 'The browser draws the filter once for the tile and repeats it. A plain PNG is cheaper still, which is why both are offered.',
      },
    ],
  },
  article: {
    heading: 'Adding grain to a flat design',
    paragraphs: [
      'Flat colour on a large screen can look plastic, and a smooth gradient often shows bands where one shade steps to the next. A little noise fixes both. Choose Fine grain, set Strength to 25%, keep the grain colour black, and leave the tile at 256 pixels. The preview fills with a light speckle that you notice up close and barely see from a distance.',
      'Copy the CSS. It is a rule with three lines: a background-image holding the SVG as a data URI, a background-size of 256px 256px, and background-repeat. Paste it onto a section and the grain sits over whatever background colour that section already has, because the texture itself is transparent between the specks.',
      'To lay grain over a gradient, put both in one background-image, noise first so it is on top. For example: background-image: url("data:image/svg+xml,..."), linear-gradient(135deg, #1b1f3b, #9b5de5). Give background-size two values to match: 256px 256px, then auto for the gradient.',
      'Paper works differently. Its low frequency gives soft blotches, like the fibres in rough paper, and it looks best with a background colour painted in. Tick the background option, choose a warm off-white such as #f5f0e6, and set the grain to a brown at 30%. Download PNG gives one tile, noise-paper-256.png, to use as a repeating texture in a design tool or as a background image file.',
      'Dark designs need the opposite grain. On a near-black background, set the grain colour to white and the strength to about 15%. Black specks would be invisible there, while faint white ones lift the surface the way film grain does in a dark photograph. Check the result on the dark preview backdrop above the CSS before you copy it.',
      'The tool has limits. It makes noise only, with no shapes, lighting or embossing. The CSS depends on the browser’s SVG filter, and browsers draw feTurbulence with small differences, so the PNG is the choice when every pixel must match. Tiles stop at 1,024 pixels. Colours are read as hex.',
    ],
  },
};

export default copy;
