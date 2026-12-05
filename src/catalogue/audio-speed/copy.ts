import type { ToolCopy } from '../types';

/** Audio Speed: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: "Change Audio Speed Like a Tape: Faster and Higher | YappyKit",
  seoDescription:
    "Speed an audio file up or slow it down the way a tape or record does, with the pitch moving along. Choose 0.5x to 2x or type a speed. Runs in your browser.",
  heroTitle: "Change Audio Speed",
  heroNote:
    "Play a recording faster or slower, like a tape: faster is higher and slower is lower. To keep the pitch, use Audio Tempo. Nothing is uploaded.",
  content: {
    howItWorks: [
      "The page tells ffmpeg that the samples were recorded at a different rate. At 1.5x, audio recorded at 44,100 samples per second is played as if it were 66,150, so it runs faster and every frequency rises by the same factor.",
      "It is then converted back to the original sample rate, so the result plays normally in any player. Nothing is stretched or smeared, which is why the sound stays clean at any speed.",
      "The page shows how far the pitch moves, in semitones. Double speed is one octave up, 12 semitones; half speed is one octave down.",
    ],
    steps: [
      "Choose an audio file, or a video for its sound.",
      "Choose a speed, from 0.5x to 2x, or type one from 0.25x to 4x.",
      "Check the new length shown next to the button, choose a format and press Change speed.",
      "Listen to the result and press Download result.",
    ],
    tips: [
      "Slowed music at 0.8x or so gives the deep, dreamy sound of slowed-and-reverb edits; add reverb elsewhere.",
      "Sped-up songs at 1.25x to 1.3x are the common nightcore speed.",
      "To make a lecture faster but keep the voice natural, use Audio Tempo instead.",
    ],
    faqs: [
      {
        q: "What is the difference between Audio Speed and Audio Tempo?",
        a: "Audio Speed changes speed and pitch together, like a tape. Audio Tempo changes only the speed and keeps the pitch, so a voice still sounds like the same person.",
      },
      {
        q: "How much does the pitch change?",
        a: "By 12 times the base-2 logarithm of the speed, in semitones. 1.5x is about 7 semitones up, 0.75x about 5 semitones down. The page shows the number for the speed you choose.",
      },
      {
        q: "Does it lower the quality?",
        a: "The speed change itself adds no artefacts. The file is resampled and encoded again in the format you choose, so save as WAV if you will edit it further.",
      },
    ],
  },
  article: {
    heading: "Speeding up a song by 1.25x, and what happens to every note",
    paragraphs: [
      "Take a 3 minute 20 second song and play it at 1.25x. It lasts 2 minutes 40 seconds, and every note is higher. That is the sound of a record played at the wrong speed, and it is also exactly how this page works. The engine does not cut or stretch anything. It relabels the audio: a song recorded at 44,100 samples per second is told it was recorded at 55,125. Played at that rate, the same samples go by 1.25 times as fast, and every frequency in them is 1.25 times higher. An A at 440 Hz becomes 550 Hz.",
      "Musicians measure pitch in semitones, and a factor of 1.25 is about 3.9 semitones up, nearly a major third. The rule is 12 times the base-2 logarithm of the speed. Doubling is exactly 12 semitones, an octave, and halving is an octave down. The page works this out for the speed you choose and shows it before anything runs.",
      "After the relabel, the audio is resampled back to 44,100 samples per second. That step does not change how it sounds; it only makes a file every player handles at its normal rate. Because no samples are invented or dropped in a stretching algorithm, the result has none of the warbling that tempo changes can produce. A tape-style speed change is the cleanest change there is, which is why it is still used for effects such as slowed and nightcore edits.",
      "The catch is that voices change character. At 1.25x a man's voice starts to sound like a boy's, and at 0.75x a woman's voice sounds like a man's. For speech that should sound natural, faster or slower, the right tool is Audio Tempo, which keeps the pitch where it is.",
      "The range here is 0.25x to 4x. Past those, speech is unrecognisable and music becomes a rumble or a squeak. The new length is the old length divided by the speed, and the page shows it. The file is encoded again in the format you choose, only its first audio track is used, and the whole file is held in the tab's memory while it is processed.",
    ],
  },
};

export default copy;
