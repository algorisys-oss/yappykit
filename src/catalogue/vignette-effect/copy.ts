import type { ToolCopy } from '../types';

/** Vignette Effect: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Vignette Effect: Darken or Fade the Edges of a Photo | YappyKit',
  seoDescription:
    'Add a smooth dark or white vignette to the edges of a photo in your browser, to draw the eye to the middle. The photo never leaves your device.',
  heroTitle: 'Add a Vignette',
  heroNote:
    'Darken the corners of a photo with a smooth fade, so the eye goes to the middle, or fade them to white for a soft look. The photo never leaves this browser tab.',
  content: {
    howItWorks: [
      'Each pixel is darkened by an amount that depends on how far it is from the middle. The distance is measured in halves of the width and height, so the shape is an oval that fits the frame.',
      'Nothing changes in the middle part of the picture. Past about a third of the way to the corners the fade starts, follows a smooth S-shaped curve, and reaches its full strength in the corners.',
      'Because the distance comes from the picture\'s own size, the small preview and the full-size download get the same vignette. The full-size image is made in a background worker.',
    ],
    steps: [
      'Choose an image, drop it on the file box, or paste one with Ctrl+V.',
      'Pick Subtle, Classic, Dramatic or Soft white edges. Open Fine-tune to set the edge strength yourself.',
      'Press Show original to compare, then press Download. JPEG stays JPEG, PNG stays PNG.',
    ],
    tips: [
      'Keep the subject near the middle: an oval about half the width and half the height of the frame is never darkened. Crop first with Image Crop if it is off to one side.',
      'Subtle is often enough. If people notice the vignette before the subject, it is too strong.',
      'Soft white edges suits a light, airy photo such as a wedding or a baby portrait. A dark vignette suits moody or dramatic ones.',
    ],
    faqs: [
      {
        q: 'Why is the vignette an oval and not a circle?',
        a: 'It follows the shape of the frame, so all four edges get the same treatment. A circle on a wide photo would darken the left and right edges much more than the top and bottom.',
      },
      {
        q: 'Will the preview match the downloaded file?',
        a: 'Yes. The fade is measured as a share of the picture\'s width and height, not in pixels, so it falls in the same place on the small preview and on the full-size image.',
      },
      {
        q: 'Is my photo uploaded?',
        a: 'No. It is read, changed and saved inside this browser tab. Nothing is sent to a server.',
      },
    ],
  },
  article: {
    heading: 'What a vignette does and how strong to make it',
    paragraphs: [
      'Old camera lenses let less light reach the corners of the film than the middle, so photos came out with darker edges. That fall-off is called a vignette. Lens makers worked hard to remove it, but photographers kept adding it back on purpose, because the eye is drawn to the brightest part of a picture. Darker edges keep attention on the subject in the middle and stop it drifting out of the frame.',
      'This tool makes the fade with a simple rule. For every pixel it measures the distance from the centre, as a share of the way to a corner. Up to about a third of the way out, nothing happens. From there to the corner, the darkening grows along a smooth S-shaped curve, so there is no visible ring where it starts. The distance is measured in halves of the width and the height, which makes the shape an oval that fits the frame, and makes the effect the same at every size.',
      'A worked example with the Classic preset, strength 55%: on a plain grey of 200, the very middle stays 200, the middle of each edge drops to about 139, and the corners drop to 90. Subtle, at 30%, takes the corners to about 140 and is hard to see unless you compare. Dramatic, at 85%, takes them to about 30, close to black. Soft white edges, at minus 60%, does the opposite: the same grey becomes lighter towards the edges, ending near 233 in the corners.',
      'Strength is a matter of taste, but there is a simple test. Look at the photo for two seconds. If you noticed the darker corners before you noticed the subject, the vignette is too strong. Portraits and food photos usually suit Subtle or Classic. Street and night photos can carry Dramatic. Use Show original to switch back and forth; a good vignette is clearer by its absence than its presence.',
      'The limits are simple. The vignette is always centred, so a subject near one edge gets darkened along with the corner; crop first if you need it in the middle. The shape is fixed: an oval, with an untouched middle about half the width and half the height of the picture. A transparent PNG keeps its transparency, and the fade is applied only to the colour. JPEG is saved again at high quality, HEIC comes out as PNG, and the largest image the tool takes is 24 megapixels.',
    ],
  },
};

export default copy;
