import type { ToolCopy } from '../types';

/** Reverse Audio: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: "Reverse Audio: Play an MP3 or WAV Backwards | YappyKit",
  seoDescription:
    "Reverse an audio file so it plays backwards, from the last sample to the first. Hear it, then download it as MP3, M4A, WAV or Opus. Nothing is uploaded.",
  heroTitle: "Reverse Audio",
  heroNote:
    "Play a recording backwards. Choose a file, press Reverse, and hear the result before you download it. Nothing is uploaded.",
  content: {
    howItWorks: [
      "The page runs ffmpeg's areverse filter in your browser. It reads the whole file, then writes the samples out in the opposite order, last sample first.",
      "Because the last sample has to come out first, the whole decoded file is held in memory before anything is written. Decoded audio is much larger than an MP3, so the page checks the length first and refuses a file that would not fit.",
      "Every channel is reversed together, so a stereo file keeps its left and right sides.",
    ],
    steps: [
      "Choose an audio file, or a video for its sound.",
      "Choose a format to save as.",
      "Press Reverse and listen to the result.",
      "Press Download result.",
    ],
    tips: [
      "A reversed cymbal or piano note makes the familiar swelling sound used before a drop in music.",
      "To reverse only part of a file, cut that part out with the Audio Trimmer first.",
      "Reversing twice gives back the original order, apart from a second round of compression if you saved as MP3.",
    ],
    faqs: [
      {
        q: "Is there a length limit?",
        a: "Yes. The decoded file must fit in memory, which is about 27 minutes for 48 kHz stereo audio, and longer for mono or lower sample rates. A longer file is refused with a message instead of failing halfway.",
      },
      {
        q: "Does it reverse the words or the sound?",
        a: "The sound. Every sample is played in the opposite order, so speech becomes the backwards gibberish you hear when a tape runs the wrong way. It does not rearrange words.",
      },
      {
        q: "Is my file uploaded?",
        a: "No. The engine runs in this tab and the file never leaves your device.",
      },
    ],
  },
  article: {
    heading: "Why reversing a file needs all of it at once, and where the limit comes from",
    paragraphs: [
      "Most audio edits work like a conveyor belt. To make a file louder, the engine reads a few thousand samples, changes them, writes them out, and moves on. Reversing cannot work that way. The first sample of the result is the last sample of the source, so nothing can be written until the very end has been read. The areverse filter therefore decodes the whole file into memory first and only then writes it out backwards.",
      "That memory is larger than the file. A 5 minute MP3 at 192 kbps is about 7 MB on disk, but decoded it is 5 minutes of 48,000 samples per second on two channels, stored as 4-byte numbers: about 115 MB. The engine runs in the browser tab with a limited amount of memory, and it also holds the source file and its own code. So the page sets a ceiling of about 600 MB of decoded audio, which is about 27 minutes of 48 kHz stereo. A mono file, or one at a lower sample rate, can be longer. The check runs on the engine's reading of the file before any work starts, and a file over the limit is refused with the reason instead of crashing the tab halfway through.",
      "Within the limit the result is exact. Every sample on every channel comes out in reverse order, so the left side stays on the left. A spoken sentence becomes the strange backwards speech familiar from tape. A piano note, which normally starts sharply and fades, becomes a sound that swells from nothing and stops suddenly. That reversed swell is a common effect in music production, often made from a cymbal crash or a reverb tail.",
      "To use only a part of a recording reversed, trim it first with the Audio Trimmer. That also keeps a long file under the memory limit, since only the clip needs to be reversed.",
      "The limits again: about 27 minutes of 48 kHz stereo at most, less on devices that give the tab little memory, and only the first audio track of a file. The result is encoded in the format you choose, so an MP3 goes through one more round of compression; WAV avoids that.",
    ],
  },
};

export default copy;
