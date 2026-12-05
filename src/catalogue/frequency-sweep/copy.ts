import type { ToolCopy } from '../types';

/** Frequency Sweep: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Frequency Sweep Generator: 20 Hz to 20 kHz Test Tone | YappyKit',
  seoDescription:
    'Play a tone that glides from low to high to test speakers, subwoofers and the top of your hearing. Choose the range and length, and save the sweep as a WAV.',
  heroTitle: 'Frequency Sweep',
  heroNote:
    'A tone that glides from one frequency to another, spending the same time on every octave. Use it to test speakers or find where your hearing stops.',
  content: {
    howItWorks: [
      'The sweep is logarithmic: it spends equal time on each octave. From 20 Hz to 20,000 Hz there are about ten octaves, so a 20 second sweep spends 2 seconds on each, and the bass is not over in a blink.',
      'Your browser\'s oscillator draws the curve itself on the audio clock, so the glide is smooth and exact. The page only reads the current frequency to show it to you.',
      'Press Stop at any moment and the page shows the frequency where you stopped. Download WAV saves the whole sweep as a 16-bit, 44.1 kHz file.',
    ],
    steps: [
      'Pick what you are testing: Full range, Bass and subwoofer, or High hearing range. Or type your own start, end and length.',
      'Set the volume low and press Play.',
      'Listen for the point where the sound fades, rattles or disappears, and press Stop or Escape there.',
      'Read the frequency you stopped at, or press Download WAV to keep the sweep.',
    ],
    tips: [
      'Sweep downwards by making the start higher than the end. Many people find the top of their hearing easier to judge when the tone comes in rather than goes out.',
      'A buzz or rattle at one point in the sweep means something in the room or the speaker cabinet resonates at that frequency.',
      'Laptop and phone speakers usually only start to make a sound somewhere between 150 Hz and 300 Hz on the way up from 20 Hz.',
      'Keep the volume low for the high hearing range. High tones can be uncomfortable before they sound loud.',
    ],
    faqs: [
      {
        q: 'Is this a hearing test?',
        a: 'No. It shows roughly where your hearing fades with your headphones at your volume. A real hearing test uses calibrated equipment in a quiet room and tests each ear at set levels. If you are worried about your hearing, see an audiologist.',
      },
      {
        q: 'Why does a log sweep sound slow at the start and fast at the end?',
        a: 'It does not: it moves at the same speed in octaves. In hertz, the last octave runs from 10,000 to 20,000 Hz and the first from 20 to 40 Hz, so the number on screen races at the end, but each octave takes the same time.',
      },
      {
        q: 'What range can most people hear?',
        a: 'Young people hear roughly 20 Hz to 20 kHz. The top falls with age and noise exposure, and many adults stop hearing somewhere between 12 and 17 kHz. That is normal.',
      },
      {
        q: 'Will this damage my speakers?',
        a: 'At moderate volume, no. Very low frequencies at high volume can push small drivers past their limits, so keep the level down for the Bass and subwoofer sweep on small speakers.',
      },
    ],
  },
  article: {
    heading: 'Testing a subwoofer and your own hearing with a sweep',
    paragraphs: [
      'A sweep plays every frequency in a range in one go, which makes it the fastest way to find what a sound system cannot do. Say you have set up a new subwoofer. Choose Bass and subwoofer, which glides from 20 Hz to 200 Hz in 15 seconds, set the volume low and press Play. A good subwoofer gives an even rumble all the way. If the sound swells hugely at one point, say 45 Hz, the room has a resonance there. If it rattles, something nearby is buzzing in sympathy.',
      'The readout under the controls shows the frequency as it plays. Stop the sweep the moment you hear the problem and the page keeps the number, for example Stopped at 47 Hz. Then you can move the subwoofer, change its crossover, or go to the Tone Generator and hold that exact frequency while you hunt for the rattle.',
      'The High hearing range sweep runs from 8,000 Hz to 20,000 Hz. Put on headphones, set a low volume, and press Stop when you can no longer hear the tone. A typical result for an adult is somewhere between 12,000 and 17,000 Hz. Try it again sweeping downwards, from 20,000 to 8,000, and press Stop when the tone appears. The two numbers usually land close together, and the average is a fair estimate of your upper limit with those headphones.',
      'Why logarithmic? Hearing works in ratios. The step from 100 Hz to 200 Hz sounds as large as the step from 1,000 Hz to 2,000 Hz, because both are one octave. A linear sweep from 20 Hz to 20 kHz would spend 99% of its time above 200 Hz, and the whole bass range would pass in about a tenth of a second. A log sweep gives every octave the same time.',
      'There are limits. Headphones and speakers are not flat, so a dip you hear may be the equipment and not your ears. The number on screen is calculated from the elapsed time and is accurate to within the time it takes you to react, which at the top of a fast sweep can be a few hundred hertz. And a browser cannot measure sound pressure, so this is a listening aid, not a calibrated measurement.',
    ],
  },
};

export default copy;
