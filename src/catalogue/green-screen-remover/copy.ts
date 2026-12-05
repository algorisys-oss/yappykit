import type { ToolCopy } from '../types';

/** Green Screen Remover: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Green Screen Remover: Chroma Key a Photo Online | YappyKit',
  seoDescription:
    'Remove a green or blue screen from a photo and take the green glow off edges and hair. You get a transparent PNG, made in your browser with no upload.',
  heroTitle: 'Green Screen Remover',
  heroNote:
    'Clear a green or blue screen from behind a person or an object, take the green glow off their edges, and save a transparent PNG. Nothing is uploaded.',
  content: {
    howItWorks: [
      'A screen is found by how far its colour leads the other two. On a green screen, green is well above both red and blue everywhere, even where the screen is lit unevenly. Skin, hair and most clothes do not have green that far ahead, which is why screens are green.',
      'Pixels where green leads by a lot become transparent, pixels where it leads a little become partly transparent, and the rest are kept. "Clean edges" keeps more of the subject; "Remove more" clears more of a dim or patchy screen.',
      'Green light bounces off the screen onto the subject and leaves a green rim on hair and shoulders. Spill removal lowers green to the level of the stronger of red and blue on every kept pixel. A real yellow, where red is as strong as green, is not changed.',
    ],
    steps: [
      'Choose a photo shot in front of a green or blue screen, or paste one.',
      'Check the screen colour. The tool reads it from the edge of the photo.',
      'Choose Clean edges, Balanced or Remove more while you watch the preview, and keep the glow removal on.',
      'Press Download PNG to save the full-size picture with a transparent background.',
    ],
    tips: [
      'Light the screen evenly and keep the subject a metre or more in front of it. Less shadow and less spill mean cleaner edges.',
      'Do not wear green in front of a green screen. Use a blue screen for a subject with green in it.',
      'Use "Show original" to compare, and zoom in on hair to judge the edges.',
      'To clear a plain white or grey background instead, use Remove Solid Background.',
    ],
    faqs: [
      {
        q: 'Does this work on video?',
        a: 'No, it works on one photo at a time. For a video you would need to process every frame, which this page does not do.',
      },
      {
        q: 'Why is part of my subject transparent?',
        a: 'That part has strong green in it: a green top, a plant, or green light reflected on a shiny surface. Choose "Clean edges", which only clears colours with a large green lead, or shoot against a blue screen.',
      },
      {
        q: 'Why are the edges still a little green?',
        a: 'Keep "Take the green glow off edges and hair" ticked. It caps green at the level of red or blue on every kept pixel. If a green line remains, choose "Balanced" or "Remove more".',
      },
      {
        q: 'Is this the same as AI background removal?',
        a: 'No. It removes a screen colour, the same way video editors key a green screen. It does not detect people, so it needs a real green or blue screen behind the subject.',
      },
    ],
  },
  article: {
    heading: 'Keying a headshot shot against a cheap green backdrop',
    paragraphs: [
      'A speaker needs a headshot on a transparent background for a conference site. It was taken at home against a green fabric backdrop with one lamp. The backdrop is bright green, about red 40, green 190, blue 60, near the lamp, and a duller red 50, green 120, blue 60 in the far corner. The speaker\'s hair has a green tint along its outer edge, where light bounced off the fabric.',
      'Choose the photo. The edge of the picture is mostly backdrop, so the tool reads it as a green screen and says so. With "Balanced", a pixel is cleared when its green is 70 or more above both red and blue, and starts to fade when the lead passes 25. The bright part of the backdrop leads by 130 and the dull corner by 60, so the bright part is cleared and the dull corner is nearly clear, with a faint trace left. "Remove more" clears it, since it fades from a lead of 12 and clears at 50.',
      'Skin of red 220, green 170, blue 140 has green 50 below red, so it is kept untouched. A strand of hair at red 90, green 140, blue 80 leads by 50: it becomes partly transparent, which is how fine hair should look against a new background. With the glow removal on, its green drops to 90, the level of its red, and the green tint goes.',
      'Press Download PNG. The full photo is keyed in a background worker in the same way and saved as a transparent PNG. Placed on the conference site\'s dark blue banner, the hair edge blends in without a green halo.',
      'The method has limits. It works on photos, not video. Anything green on the subject, such as a scarf, eyes or a plant, can be cleared with the screen. Deep shadows on the backdrop may be too dark to show a clear green lead and stay behind. Motion blur and very fine hair may keep a trace of green. Pictures above 24 megapixels are refused to stay within a browser tab\'s memory.',
    ],
  },
};

export default copy;
