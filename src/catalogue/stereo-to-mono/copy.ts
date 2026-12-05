import type { ToolCopy } from '../types';

/** Stereo to Mono: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: "Stereo to Mono and Mono to Stereo Audio Converter | YappyKit",
  seoDescription:
    "Mix a stereo file down to mono, keep only the left or right side, or turn mono into stereo. Works on MP3, WAV, M4A and video soundtracks, in your browser.",
  heroTitle: "Stereo to Mono (and Back)",
  heroNote:
    "Mix both sides into one channel, keep only the side with the voice, or copy a mono file to both sides. Nothing is uploaded.",
  content: {
    howItWorks: [
      "Mix to mono adds the left and right sides at half volume each. Nothing on either side is lost, and two loud sides cannot add up to clipping.",
      "Left side only and Right side only keep one channel and drop the other. They are for recordings where the voice is on one side and the other side is silent or noisy.",
      "Mono to stereo copies the single channel to both sides. Surround files are mixed down to stereo or mono with ffmpeg's standard downmix.",
    ],
    steps: [
      "Choose an audio file, or a video for its sound.",
      "Choose what it should become: Mix to mono, Left side only, Right side only, or Mono to stereo.",
      "Choose a format and press Convert channels.",
      "Listen to the result and press Download result.",
    ],
    tips: [
      "If a recording plays in only one ear, choose the side with the sound. Mixing would halve its volume.",
      "A mono file is about half the size of the same audio in stereo when saved as WAV.",
      "Mono to stereo does not create width. It makes the file play in both ears on players that expect two channels.",
    ],
    faqs: [
      {
        q: "Why is my mono mix quieter than the stereo file?",
        a: "Each side is added at half volume so the mix cannot clip. If only one side had sound, the mix is half as loud. Use Left side only or Right side only for those files, or raise the result with Change Audio Volume.",
      },
      {
        q: "What happens if the file is already mono?",
        a: "The engine reads the file's channel count before doing anything, and the page tells you the file is already mono instead of making a copy.",
      },
      {
        q: "Will mono to stereo make it sound wider?",
        a: "No. Both sides carry the same signal, so it sounds centred, exactly like the mono file. It is useful for players and editors that only accept stereo.",
      },
    ],
  },
  article: {
    heading: "The interview that plays only in the left ear",
    paragraphs: [
      "A common problem: someone records an interview through a USB audio interface with one microphone plugged into input 1. The interface records two channels, and the file plays only in the left ear. On earbuds that is distracting, and on a phone speaker that plays only one channel it may be silent. The fix is to make a mono file from the side that has the voice.",
      "There are two ways to make mono here, and choosing between them matters. Mix to mono adds the two sides at half volume each. For a normal stereo song that is the right choice: instruments placed on the left and on the right both survive, and two sides at full scale can only add up to full scale, so the mix cannot clip. For the one-sided interview it is the wrong choice. The empty right side contributes nothing, so the voice comes out at half volume, 6 dB quieter than it was. Left side only keeps the left channel at full level and drops the silent right one, which is what that file needs.",
      "The other direction exists for compatibility. Some editors, players and video platforms expect two channels and handle a mono file badly, for example by playing it in one ear. Mono to stereo copies the single channel to both sides. The result sounds exactly like the mono file, centred, and it is twice the size as WAV. It does not invent width or space; no simple conversion can.",
      "Files with more than two channels, such as a 5.1 film soundtrack, go through ffmpeg's standard downmix to stereo or to mono, which keeps the centre dialogue channel and blends in the others at lower levels. The page does not ask which side to keep for those.",
      "The tool reads the channel count from the file before doing anything, so asking for mono on a file that is already mono gets a plain message instead of a copy. It processes the first audio track only. The file is encoded again in the format you choose, so save as WAV if you will edit it further.",
    ],
  },
};

export default copy;
