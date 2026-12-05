import type { ToolCopy } from '../types';

/** Audio Tempo: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: "Change Audio Tempo Without Changing the Pitch | YappyKit",
  seoDescription:
    "Make audio faster or slower and keep the pitch, so voices sound like the same person. Pick 0.5x to 2x, or give a length to fit and the tempo is worked out.",
  heroTitle: "Change Audio Tempo",
  heroNote:
    "Faster or slower, with the pitch kept. Choose a tempo, or type how long the result should last. Nothing is uploaded.",
  content: {
    howItWorks: [
      "The page runs ffmpeg's atempo filter in your browser. It cuts the audio into short overlapping pieces and lays them closer together to go faster, or further apart to go slower, matching each piece to the last so the joins do not click.",
      "Because the pieces themselves are not played faster, the pitch does not change. A voice at 1.5x sounds like the same person talking quickly.",
      "If you know the length you need, type it into Or make it last. The page divides the current length by it to find the tempo, and tells you if that is out of range.",
    ],
    steps: [
      "Choose an audio file, or a video for its sound.",
      "Choose a tempo from 0.5x to 2x, type one up to 3x, or type a length such as 01:00 to fit.",
      "Check the new length shown next to the button, choose a format and press Change tempo.",
      "Listen to the result and press Download result.",
    ],
    tips: [
      "1.25x to 1.5x is comfortable for lectures and podcasts. Most people can follow speech at that pace.",
      "0.75x helps when transcribing fast speech or learning a song part by ear.",
      "Fitting a 65 second voice-over into a 60 second slot needs about 1.08x, which few listeners notice.",
    ],
    faqs: [
      {
        q: "How is this different from Audio Speed?",
        a: "Audio Speed changes the pitch with the speed, like a tape. Audio Tempo keeps the pitch, so voices stay natural. Use Speed for effects and Tempo for speech.",
      },
      {
        q: "Why does fast speech sound slightly choppy?",
        a: "Going faster means leaving out small slices of the sound. Past about 1.5x the gaps start to be heard as roughness on long vowels. That is a limit of the method, which is why the range stops at 3x.",
      },
      {
        q: "Can I make a file exactly 60 seconds long?",
        a: "Type 01:00 into Or make it last. The tempo is rounded to three decimal places, so the result lands within a few hundredths of a second of the target.",
      },
    ],
  },
  article: {
    heading: "Fitting a 68 second voice-over into a 60 second ad slot",
    paragraphs: [
      "A small business records a voice-over for a radio or video ad. The script ran long, and the recording is 68 seconds against a 60 second slot. Recording again is one fix. The other is to speed it up by the ratio of the two lengths, 68 divided by 60, which is about 1.133x. Typing 01:00 into Or make it last does that division and sets the tempo to 1.133x, and the page shows the length it will produce before anything runs.",
      "Changing speed the simple way, like a tape, would also raise the voice by just over 2 semitones. The speaker would sound slightly higher and a bit less like themselves. A tempo change avoids that. The atempo filter cuts the audio into short overlapping windows, a few tens of milliseconds each, and places them closer together than they were recorded. Each window is lined up with the previous one by finding where their waveforms match best, so the joins do not click. The windows are played at their normal rate, so the pitch stays where it was, and only the pacing changes.",
      "That method has a cost, and it grows with the change. At 1.1x it is very hard to hear. At 1.5x, long vowels and sustained music notes start to sound slightly rough, because small slices of them are being left out. Slowing down repeats slices, and below about 0.75x a voice can take on a faint echo. For that reason the presets run from 0.5x to 2x and the exact field stops at 3x. For speech, staying between 0.8x and 1.3x keeps it natural.",
      "Music is harder than speech. A steady beat survives well, but chords and cymbals show the joins sooner. For a song that only needs to be a little shorter, trimming a repeated section often sounds better than a tempo change.",
      "The limits: 0.5x to 3x, rounded to three decimal places when fitting a length, so the result lands within a few hundredths of a second. The first audio track only is used, the file is encoded again in the format you choose, and the whole file is held in the tab's memory.",
    ],
  },
};

export default copy;
