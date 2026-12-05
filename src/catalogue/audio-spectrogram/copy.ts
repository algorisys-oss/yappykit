import type { ToolCopy } from '../types';

/** Audio Spectrogram: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Audio Spectrogram: See Frequencies Over Time, Save as PNG | YappyKit',
  seoDescription:
    'Turn any audio file into a spectrogram that shows which frequencies are loud at each moment. Read the strongest pitch, point to measure, save as PNG. No upload.',
  heroTitle: 'Audio Spectrogram',
  heroNote:
    'See which frequencies are in a recording at each moment: time runs across, pitch runs up, and brighter means louder. Save the picture as a PNG.',
  content: {
    howItWorks: [
      'The file is decoded by your browser and passed to a background worker. The worker splits it into short slices and runs a Fourier transform on each one, which measures how much of every frequency the slice contains.',
      'Each slice becomes one column of the picture. Low frequencies are at the bottom, high ones at the top, and the brightness of each point is its level in decibels. Stereo channels are combined by power, so they cannot cancel each other out.',
      'The page also finds the strongest frequency in the whole file and shows it, which is a quick way to check the pitch of a test tone or a hum.',
    ],
    steps: [
      'Choose an audio file.',
      'Pick Time, Balanced or Pitch depending on whether you need sharp timing or sharp frequency detail.',
      'Switch the scale to Log to give low notes and speech more room.',
      'Point at the picture to read the time, frequency and level, then press Download PNG.',
    ],
    tips: [
      'Mains hum shows as a steady line at 50 Hz or 60 Hz, often with copies at 100 and 150 Hz or 120 and 180 Hz.',
      'A lowpass MP3 shows as a hard ceiling: nothing above 16 kHz, for example, even though the music had cymbals.',
      'Whistling, birdsong and test tones show as thin bright lines; noise shows as a wide grey wash.',
      'Use Pitch for music notes close together, and Time for drum hits and fast speech.',
    ],
    faqs: [
      {
        q: 'Why can I not have sharp timing and sharp pitch at once?',
        a: 'Each column is one slice of audio. A longer slice measures frequency more finely but blurs when things happened. This is a property of the maths, not of the tool. Pitch uses 8,192 samples per slice; Time uses 512.',
      },
      {
        q: 'Why does the picture stop at half the sample rate?',
        a: 'A digital file can only hold frequencies up to half its sample rate. A 44.1 kHz file goes up to 22,050 Hz; a 16 kHz recording goes up to 8,000 Hz.',
      },
      {
        q: 'What do the colours mean?',
        a: 'Brightness follows level in decibels, from the background colour for very quiet, through the accent colour, to the text colour for the loudest parts. The colours come from the site theme, so they change with light and dark mode.',
      },
      {
        q: 'Is my audio uploaded?',
        a: 'No. Decoding and the Fourier transforms both run inside this browser tab.',
      },
    ],
  },
  article: {
    heading: 'Reading a spectrogram: a hum, a whistle and a cheap MP3',
    paragraphs: [
      'A spectrogram answers a question a waveform cannot: which pitches are sounding at each moment. Open a recording of a room with a fridge running and you will see a thin horizontal line near the bottom, usually at 50 Hz in Europe and much of Asia or 60 Hz in the Americas, with fainter copies at two and three times that frequency. That line is mains hum. It runs from the left edge to the right because it never stops.',
      'Now whistle a rising note into your phone and open the recording. The whistle appears as one bright curve climbing from left to right, because a whistle is close to a pure tone. Speech looks very different: stacks of parallel bands, called harmonics, that move up and down together as the voice rises and falls, broken by gaps between words. Consonants such as s and sh appear as fuzzy patches high up, since they are noise rather than notes.',
      'Spectrograms are also a quick quality check for music files. Open an MP3 made at a low bitrate and you will often see a sharp ceiling around 16 kHz: above it the picture is empty, because the encoder threw those frequencies away to save space. A file that claims to be lossless but shows the same ceiling was probably converted from an MP3. The Strongest frequency line is useful too. Play a 440 Hz test tone into a recorder, open the file, and it should read about 440 Hz.',
      'The Sharper in choice sets the slice length. At 44.1 kHz, Balanced uses 2,048 samples, which is 46 ms of sound and steps of about 21.5 Hz. Pitch quadruples the slice for finer frequency steps, which helps to separate two close notes. Time cuts it to 512 samples, which shows drum hits as crisp vertical lines. The Log scale gives each octave the same height, which matches how we hear and gives bass and voices more room.',
      'There are limits. The picture has at most 1,200 columns, so a long file is summarised: each column averages up to eight slices from its part of the file, and very short events in a long file can disappear. Levels are relative to a full-scale sine wave and the colour range covers 90 dB below the loudest point, so very quiet detail is shown as background. And the whole file is decoded into memory, so very long recordings may be too large for a browser tab.',
    ],
  },
};

export default copy;
