import type { ToolCopy } from '../types';

/** Tone Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Tone Generator: Play Any Frequency or Note, Save as WAV | YappyKit',
  seoDescription:
    'Play a sine, square, sawtooth or triangle tone at any frequency from 10 Hz to 22 kHz, or pick a note such as A4 = 440 Hz. Download the tone as a WAV file.',
  heroTitle: 'Tone Generator',
  heroNote:
    'Pick a note or type a frequency, choose a wave shape, and press Play. Start with the volume low. The same tone can be saved as a WAV file.',
  content: {
    howItWorks: [
      'The tone is made by your browser\'s Web Audio oscillator. Its square, sawtooth and triangle waves are band-limited, which means they contain no harmonics above what the sound card can play, so high notes do not pick up whistling artefacts.',
      'Notes use equal temperament tuned to A4 = 440 Hz, the usual concert pitch. Each semitone is the twelfth root of two above the last, so C4 (middle C) is 261.63 Hz.',
      'Download WAV renders the same oscillator offline at 44.1 kHz and saves it as a 16-bit file, with a short fade at each end so it does not click.',
    ],
    steps: [
      'Choose a note from the list, or type a frequency in hertz.',
      'Pick a wave shape: Sine for a pure tone, the others for a brighter sound.',
      'Set the volume low and press Play. Raise it slowly. Press Stop or Escape to stop.',
      'Choose a file length and press Download WAV to save the tone.',
    ],
    tips: [
      'Change the frequency or shape while it plays; the tone follows without stopping.',
      'Phone and laptop speakers produce very little below about 200 Hz, so a 50 Hz tone may seem silent on them.',
      'Square and sawtooth waves sound much louder than a sine at the same level, so the page turns them down a little.',
      'If a typed frequency sits between two notes, the line under the controls says which note it is near and how many cents off.',
    ],
    faqs: [
      {
        q: 'Is A4 always 440 Hz?',
        a: 'It is the international standard and what nearly all tuners use. Some orchestras tune slightly higher, to 442 or 443 Hz, and some early music groups use 415 Hz. Type the exact frequency if you need one of those.',
      },
      {
        q: 'What is the highest and lowest tone I can play?',
        a: 'This page allows 10 Hz to 22,000 Hz. Most adults hear roughly 20 Hz to somewhere between 12 and 17 kHz, and the top end falls with age. Whether a speaker can play the extremes is another matter.',
      },
      {
        q: 'Why does a square wave sound buzzy?',
        a: 'A square wave contains the base frequency plus odd harmonics: three, five, seven times it and so on. A sine wave has no harmonics at all, which is why it sounds pure.',
      },
      {
        q: 'Is it safe for my ears and speakers?',
        a: 'Keep the volume low, especially with headphones and with high frequencies, which can be uncomfortable before they seem loud. Very low tones at high volume can damage small speakers. The page starts at a low volume and never plays until you press Play.',
      },
    ],
  },
  article: {
    heading: 'Using a test tone to tune, test and measure',
    paragraphs: [
      'A steady tone is one of the most useful sounds there is. Musicians tune to it, engineers test equipment with it, and teachers use it to show what a frequency is. Pick A4 from the list and you get 440 Hz, the note an orchestra tunes to. Press Play with the volume low, then hold a string or a tuning app next to the speaker and compare.',
      'For testing speakers, start at a low frequency and work up. Choose Any frequency and type 40, then 60, then 100. On a laptop you will probably hear nothing at 40 Hz and a faint hum at 100 Hz, because small speakers cannot move enough air for deep bass. On a subwoofer, 40 Hz is a felt rumble. If a room has a rattle, a tone at the right frequency will find it quickly: slowly change the number until something in the room buzzes along.',
      'The wave shape changes the colour of the sound, not its pitch. A sine is the purest tone. A triangle adds a little brightness, a square sounds hollow and buzzy like an old video game, and a sawtooth is the brightest, the starting point of many synthesiser sounds. Switching shapes while a note plays is a quick way to hear what harmonics do.',
      'The WAV download is useful when you need the tone in another program: as a reference track in an audio editor, a calibration signal for a recorder, or a test file for a hearing aid fitting app. For example, a 30 second 1,000 Hz sine is a standard reference tone for checking that every device in a chain shows the same level. The file is rendered by the same oscillator you hear.',
      'There are limits. The pitch is exact, but what you hear depends on your speakers, your room and your ears, so this is not a calibrated measurement tool or a hearing test. The volume slider controls the level in your browser, not the absolute loudness, which also depends on your system volume and your headphones. And the WAV is always at a fixed level of about -6 dBFS for a sine, whatever the slider says.',
    ],
  },
};

export default copy;
