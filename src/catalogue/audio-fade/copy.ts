import type { ToolCopy } from '../types';

/** Audio Fade: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: "Fade In and Fade Out Audio Online, No Upload | YappyKit",
  seoDescription:
    "Add a fade in at the start and a fade out at the end of an MP3, WAV or M4A file. Choose Quick, Gentle or Slow, or type the seconds. Runs in your browser.",
  heroTitle: "Fade Audio In and Out",
  heroNote:
    "Make a recording start from silence and end in silence. Choose how slow each fade should be. The file stays on your device.",
  content: {
    howItWorks: [
      "A fade in raises the volume from silence to full over the time you choose, starting on the first sample. A fade out lowers it from full to silence, ending on the last sample.",
      "The page runs ffmpeg's afade filter in your browser. The fade out is placed from the engine's own reading of the file's length, so it ends exactly at the end rather than a little before it.",
      "If the two fades together are longer than the file, both are shortened in proportion so they meet in the middle instead of overlapping.",
    ],
    steps: [
      "Choose an audio file, or a video for its sound.",
      "Choose a fade in and a fade out: None, Quick (0.5 s), Gentle (2 s) or Slow (5 s), or type the seconds.",
      "Choose a format and press Add fades.",
      "Listen to the start and the end of the result, then press Download result.",
    ],
    tips: [
      "A clip cut out of a song usually needs a fade out of 2 to 3 seconds to end naturally.",
      "A quick fade of half a second removes the click at the start or end of a clip without making it sound faded.",
      "For background music under a video, a slow fade out of 5 seconds ends it without drawing attention.",
    ],
    faqs: [
      {
        q: "Can I fade only the end?",
        a: "Yes. Set Fade in to None and choose a fade out. Either fade can be on its own.",
      },
      {
        q: "Does a fade change the length of the file?",
        a: "No. The fade is applied to the audio that is already there. To shorten the file first, use the Audio Trimmer, then fade the result.",
      },
      {
        q: "What shape is the fade?",
        a: "A straight line in level, from silence to full. It is the plain fade most editors use by default, and over a second or more it sounds smooth.",
      },
    ],
  },
  article: {
    heading: "Ending a 30 second song excerpt without a jolt",
    paragraphs: [
      "A teacher cuts 30 seconds out of the middle of a song to play in class. Played as it is, the clip starts on a loud beat and stops dead in the middle of a bar. Both edges sound like mistakes. A fade fixes each edge differently. The start only needs to avoid a jolt, so a Quick fade in of half a second is enough: the first beat is still heard, just not as a click. The end needs to sound finished, so a Gentle fade out of 2 seconds, or a Slow one of 5, lets the music fall away.",
      "The fade in starts at the first sample, at silence, and reaches full volume after the time you chose. The fade out is placed so that it reaches silence on the very last sample. To do that, the page uses the length the engine reads from the file, not the length the browser's player reports, because the two can differ by a few hundredths of a second in compressed formats. A fade placed from the wrong length would end early and leave a short burst of full volume after it, or end late and never quite reach silence.",
      "Short files need care. On a 4 second clip, a 5 second fade in and a 5 second fade out cannot both fit. Rather than let the second fade overwrite the first, both are shortened in the same proportion, here to 2 seconds each, and they meet in the middle. The page says so before you run it.",
      "Fades are a matter of taste, but some lengths work well. Half a second removes clicks and keeps energy. Two seconds is a natural end for most music. Five seconds or more suits ambient music and the end of a video, where a slow fade feels like a scene ending rather than a song stopping.",
      "This tool fades the file's own edges and nothing else. It cannot fade the middle of a file, crossfade two files into each other, or shape the curve beyond a straight line. The file is decoded and encoded again, so save as WAV if it will be edited further. The whole file is held in the tab's memory while it is processed.",
    ],
  },
};

export default copy;
