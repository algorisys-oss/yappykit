import type { ToolCopy } from '../types';

/** Audio Trimmer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: "Audio Trimmer: Cut an MP3 or WAV to a Start and End | YappyKit",
  seoDescription:
    "Cut an audio file down to the part you want. Set a start and an end by typing or from the player, hear the result, and download it. Nothing is uploaded.",
  heroTitle: "Audio Trimmer",
  heroNote:
    "Keep only the part of a recording you want. Set the start and end, by typing or from the player, and download the cut. Nothing is uploaded.",
  content: {
    howItWorks: [
      "The page runs ffmpeg in your browser. It seeks to your start point and reads only up to your end point, so cutting a minute out of a long recording does not process the rest of it.",
      "The cut is exact to the sample, not to the nearest MP3 frame or keyframe. The file is decoded and encoded again in the format you choose, so the edges land where you asked.",
      "Times can be typed as minutes and seconds, such as 01:30.5, or as plain seconds, such as 90.5. The two buttons under the fields copy the player's current position.",
    ],
    steps: [
      "Choose an audio file, or a video for its sound.",
      "Play it and press Start at the playhead where the part begins, then End at the playhead where it ends. Or type the times.",
      "Check the length shown next to the Trim button, and choose a format if you want a different one.",
      "Press Trim, listen to the result, and press Download result.",
    ],
    tips: [
      "Pause the player just before the first word, not on it, so the first sound is not clipped.",
      "To make a ringtone, keep 30 seconds or less and save as M4A.",
      "Saving as WAV avoids a second round of compression if you will edit the clip again.",
      "To cut a cough out of the middle, trim the two halves and join them with the Audio Joiner.",
    ],
    faqs: [
      {
        q: "Is my recording uploaded?",
        a: "No. The engine runs in this tab and reads the file from your disk. The cut is made on your device.",
      },
      {
        q: "Why is my trimmed MP3 re-encoded instead of copied?",
        a: "An MP3 can only be copied in whole frames of about 26 ms, so a copied cut lands near your time, not on it. Encoding again puts the edges exactly where you set them. At Music or Best quality the extra loss is very hard to hear.",
      },
      {
        q: "Can I remove a part from the middle?",
        a: "Not in one step here. Trim the part before it and the part after it into two files, then join them with the Audio Joiner.",
      },
    ],
  },
  article: {
    heading: "Cutting a 40 second quote out of a 52 minute interview",
    paragraphs: [
      "Say a journalist has a 52 minute interview as an MP3 and wants one answer from it, which starts at 31 minutes 12 seconds and ends at 31 minutes 52.5 seconds. Typing 31:12 into Start and 31:52.5 into End gives a 40.5 second clip, and the page shows that length before anything runs. If the exact times are not known, play the file, pause just before the answer begins, and press Start at the playhead; then do the same at the end. The fields take the player's position to a tenth of a second.",
      "The engine seeks before it reads. It jumps to 31:12 in the file and decodes only the next 40.5 seconds, instead of decoding the 31 minutes in front of the quote and throwing them away. On a phone that is the difference between a few seconds and a minute of waiting. The seek is still exact: ffmpeg decodes from the nearest point it can reach and discards samples up to your start, so the clip begins on the sample you asked for.",
      "The clip is encoded again rather than copied. Copying is lossless, but an MP3 can only be cut on frame boundaries, about every 26 milliseconds, and an M4A on its own packet boundaries. A copied cut would start slightly before or after the word you chose. Encoding costs a little quality, which at the Music setting of 192 kbps is very hard to hear on a spoken quote, and the edges land where you set them. If the clip will go into an editor afterwards, save it as WAV and nothing more is lost.",
      "A clean edit also depends on where you cut. Cutting in the middle of a word leaves a click. Cutting in the short silence before a sentence sounds natural, so leave a tenth of a second of room on each side. For a cut that ends abruptly on music, the Audio Fade tool adds a short fade out.",
      "The trimmer keeps one stretch of the file. It cannot remove a part from the middle in one step; make two clips and join them. The whole source file is read into the tab's memory, so a multi-hour WAV can fail on a device with little memory. Only the first audio track is kept, and a video's picture is dropped.",
    ],
  },
};

export default copy;
