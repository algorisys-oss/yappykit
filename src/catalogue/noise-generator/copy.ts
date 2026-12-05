import type { ToolCopy } from '../types';

/** Noise Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'White, Pink and Brown Noise Generator, Free WAV Download | YappyKit',
  seoDescription:
    'Play white, pink or brown noise in your browser for focus, sleep, tinnitus masking or speaker testing. Every colour plays at the same level. Save it as WAV.',
  heroTitle: 'Noise Generator',
  heroNote:
    'Choose white, pink or brown noise and press Play. Start quiet. Every colour plays at the same average level, and each can be saved as a WAV file.',
  content: {
    howItWorks: [
      'White noise is random samples with equal energy at every frequency, which the ear hears as a bright hiss. Pink noise is white noise filtered so each octave has equal energy, which sounds softer. Brown noise falls off faster still and sounds like a deep rumble.',
      'Pink noise uses Paul Kellet\'s filter, which matches the ideal slope to within about 0.05 dB. Brown noise is white noise summed over time with a slight leak, so it cannot drift away from zero. All three are scaled to the same RMS level, so switching colours does not make a jump in volume.',
      'Live, the page loops ten seconds of noise whose end is blended into its start, so there is no click. The WAV is computed at its full length, so it never repeats.',
    ],
    steps: [
      'Choose White, Pink or Brown.',
      'Set the volume low and press Play.',
      'Raise the volume slowly to a comfortable level. Press Stop or Escape to stop.',
      'Pick a file length and press Download WAV to keep the noise.',
    ],
    tips: [
      'Pink noise is the usual choice for testing and balancing speakers, because every octave gets the same energy.',
      'Brown noise is the gentlest on the ears and is popular for sleep and for covering low traffic rumble.',
      'For a whole night, download the 5 minute file and loop it in a media player.',
      'Switch colours while it plays to hear the difference straight away.',
    ],
    faqs: [
      {
        q: 'Which noise is best for sleep or focus?',
        a: 'It is personal. Many people find white noise too harsh and prefer pink or brown. Try each at a low volume for a few minutes. There is no strong evidence that one colour is better than another.',
      },
      {
        q: 'Why is brown noise called brown?',
        a: 'It is named after Brownian motion, the random jiggling of particles first described by the botanist Robert Brown, not after the colour. The maths of that motion produces this kind of signal.',
      },
      {
        q: 'Is it the same noise every time?',
        a: 'No. The live sound is fresh random noise each time you press Play, and each download is new random noise at its full length.',
      },
      {
        q: 'Can noise damage my hearing?',
        a: 'Any sound can if it is loud for long enough. Keep noise for sleep quiet, at about the level of a soft fan, and use a speaker rather than headphones overnight if you can.',
      },
    ],
  },
  article: {
    heading: 'White, pink and brown: what the colours mean',
    paragraphs: [
      'Noise is sound with no pitch, made of random values. The colour names describe how its energy is spread across frequencies, borrowed loosely from light. White light has all colours mixed equally, and white noise has all frequencies at equal strength per hertz. Because there are far more hertz in the high octaves than in the low ones (10,000 to 20,000 Hz is one octave, so is 20 to 40 Hz), white noise sounds very bright: a hiss, like an untuned radio.',
      'Pink noise fixes that by giving each octave the same energy. Its level falls by 3 dB every time the frequency doubles. To the ear this sounds balanced, more like steady rain than hiss, and it is why sound engineers use pink noise to set up speakers. Play it through a pair of speakers and walk around the room: places where it sounds dull or boomy are where the room is changing the sound.',
      'Brown noise falls by 6 dB per octave, twice as steeply, so most of its energy is in the bass. It sounds like a waterfall heard from a distance or the inside of a plane. Many people find it the most comfortable for long listening, which is why it has become popular for sleep and for focus. On small phone speakers, which cannot play much bass, brown noise can sound surprisingly quiet.',
      'All three colours on this page are scaled to the same average level, so switching between them compares the sound and not the volume. The live player starts at a low volume and changes only when you move the slider. For a long session, such as a night of sleep, the download is the better choice: a 5 minute WAV looped by a music player uses no browser tab and keeps playing when the screen is locked.',
      'There are limits. The live sound loops every ten seconds; the loop has no click, but a trained ear can sometimes notice the pattern repeating. Downloads are mono, 16-bit, 44.1 kHz, so a 5 minute file is about 26 MB. And the claims made for noise colours in sleep and focus apps go beyond the evidence: noise can mask distracting sounds, which is a real benefit, but no colour has been shown to be best for everyone.',
    ],
  },
};

export default copy;
