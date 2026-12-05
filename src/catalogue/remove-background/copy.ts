import type { ToolCopy } from '../types';

/** Remove Solid Background: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Remove a White or Solid Background: Transparent PNG | YappyKit',
  seoDescription:
    'Make a white or single-colour background transparent: the colour is found for you, edges stay soft, and you get a PNG. No AI and no upload.',
  heroTitle: 'Remove Solid Background',
  heroNote:
    'For a product, logo or drawing on a plain white or coloured background. The colour is found for you, the background becomes transparent, and nothing is uploaded.',
  content: {
    howItWorks: [
      'This tool removes one colour, not a subject. It reads the edge of the picture and takes the colour most of the edge shares as the background. You can also click the picture to pick it, or type it.',
      'Every pixel close enough to that colour becomes transparent. "Clean edges" takes only near matches, "Remove more" takes colours further away, such as a background in uneven light. Pixels just past the limit become partly transparent, and the background colour is taken out of them, so the cut-out has no pale rim on a dark page.',
      'By default only background that reaches the edge of the picture is removed, by spreading in from the border. White inside the subject, such as a label on a bottle or the white of an eye, is kept. Untick the box to remove the colour everywhere, for example inside the letters of a logo.',
    ],
    steps: [
      'Choose a picture, or paste one.',
      'Check the background colour the tool found. If it is wrong, click the background on the picture.',
      'Choose Clean edges, Balanced or Remove more, and a soft or sharp edge, while you watch the preview.',
      'Press Download PNG to save the full-size picture with a transparent background.',
    ],
    tips: [
      'Press "Show original" to compare. Then click on the part of the background that is left over to make it the colour to remove.',
      'A photo with a shadow under the object keeps most of the shadow. "Remove more" takes the lighter part of it.',
      'For a logo with holes, such as the inside of an O, untick "Only background that reaches the edge".',
      'The result is always a PNG, because JPEG cannot hold transparency.',
    ],
    faqs: [
      {
        q: 'Does this use AI to find the subject?',
        a: 'No. It removes one colour and the shades close to it. It works well on a plain background, such as a product on white or a logo on a flat colour. It cannot cut a person out of a room or a street.',
      },
      {
        q: 'Why is part of my subject see-through?',
        a: 'Parts of the subject are close to the background colour, such as a white shirt on a white wall. Choose "Clean edges", or keep "Only background that reaches the edge" ticked so white inside the subject is not touched.',
      },
      {
        q: 'Why is there a thin coloured line left around the object?',
        a: 'Those pixels are further from the background colour than the limit, often because of JPEG blur. Choose "Remove more" or a soft edge, which fades those pixels and takes the background colour out of them.',
      },
      {
        q: 'Is my picture uploaded?',
        a: 'No. The preview is made on this page and the full-size picture in a background worker, both on your device.',
      },
    ],
  },
  article: {
    heading: 'Cutting a mug out of a white studio photo for a shop listing',
    paragraphs: [
      'A seller has a photo of a blue mug on a white sweep, 3000 by 3000 pixels. The shop wants product images on a transparent background so they sit on the page\'s own grey. The white in the photo is not pure white: it runs from 252 at the top to about 238 near the base, where the light falls off, with a soft shadow under the mug.',
      'Choose the photo. The tool reads the edge of the picture, groups similar colours together and finds a near-white group covering almost all of the edge. It shows that colour and the share of the edge it covers, for example 96%. The live preview at 800 pixels shows the mug on a checkerboard, which stands for transparency.',
      'With "Balanced", every pixel within 15% of the largest possible colour difference from that white is cleared, and the next 8% fade out. That takes the whole sweep, including the darker part near the base. The handle of the mug has a white highlight on its glaze. Because only background that reaches the edge is removed, that highlight stays, since the blue of the mug surrounds it. The soft shadow under the mug is darker than the limit, so most of it stays as a grey patch; "Remove more" takes its lighter half.',
      'Press Download PNG. The full 3000 by 3000 picture is processed in a background worker in the same way and saved as a PNG with a transparent background. On the edge of the mug, pixels that were half blue and half white become half transparent and fully blue, so the mug has no white fringe on the shop\'s grey.',
      'The limits are those of colour matching. A background that changes colour, such as a gradient, a textured wall or a busy room, cannot be described by one colour. A subject that shares the background\'s colour will lose those parts. Pictures above 24 megapixels or 10,000 pixels on a side are refused, to stay within a browser tab\'s memory. For green or blue screens, Green Screen Remover handles uneven lighting better.',
    ],
  },
};

export default copy;
