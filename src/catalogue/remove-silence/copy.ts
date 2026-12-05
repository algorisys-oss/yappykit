import type { ToolCopy } from '../types';

/** Remove Silence: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: "Remove Silence from Audio: Cut Long Pauses Online | YappyKit",
  seoDescription:
    "Cut the silent stretches out of a recording: long gaps only, every pause over a second, or a tight edit for speech. Leaves a short breath in each pause. No upload.",
  heroTitle: "Remove Silence from Audio",
  heroNote:
    "Cut the long pauses out of a recording. Choose which pauses should go and how quiet the room was. Nothing is uploaded.",
  content: {
    howItWorks: [
      "The page runs ffmpeg's silenceremove filter in your browser. It measures the level in short windows of 20 milliseconds, and treats any stretch below the threshold as silence.",
      "Silence shorter than the minimum you choose is left alone. Longer silence is cut down to a short pause, so sentences do not run into each other. Silence at the very start and end is removed too.",
      "What counts as silent depends on the room. In a quiet room, anything below -50 dB is silence. With some background noise, such as a fan or traffic, the threshold rises to -35 dB so the noise itself is not mistaken for sound.",
    ],
    steps: [
      "Choose an audio file, or a video for its sound.",
      "Choose which pauses should go: Only long gaps, Every pause over a second, or Tighten speech.",
      "Choose how quiet the room was, then a format, and press Remove silence.",
      "Listen to the result, check its new length, and press Download result.",
    ],
    tips: [
      "Start with Every pause over a second. Tighten speech suits fast-paced edits but can feel rushed.",
      "If nothing was removed, the background is louder than you chose. Try Some background noise.",
      "If quiet words were cut, the threshold was too high. Try Quiet background.",
      "Listen to the whole result once. Silence removal cannot tell a pause for effect from a hesitation.",
    ],
    faqs: [
      {
        q: "Will it cut quiet words?",
        a: "Only if they are quieter than the threshold for longer than the minimum pause. At -50 dB that is very rare. At -35 dB, a whispered trailing word in a quiet recording could be shortened.",
      },
      {
        q: "Why is the new length only shown afterwards?",
        a: "How much is removed depends on the recording, so it cannot be known before the filter has run. The result's real length is read from the finished file.",
      },
      {
        q: "Is my recording uploaded?",
        a: "No. Everything runs in this browser tab, and the file never leaves your device.",
      },
    ],
  },
  article: {
    heading: "Taking the dead air out of a recorded lecture",
    paragraphs: [
      "A teacher records a 45 minute lesson for students who missed it. Between sections there are long pauses while slides change, students write, or the teacher looks something up. Together they add up to several minutes of nothing, and students skipping through the recording keep landing in them. Removing silence takes those minutes out without touching the speech.",
      "The filter listens in windows of 20 milliseconds and measures each window's level. Any run of windows below the threshold is silence. A pause shorter than the minimum, such as the half second between two sentences, is left exactly as it was. A longer pause is cut down to a short remainder instead of to nothing: with Every pause over a second, a 6 second pause becomes 0.3 seconds. Cutting pauses to zero would make the end of one sentence collide with the start of the next, which sounds like a mistake. Silence before the first word and after the last is removed in the same way.",
      "The threshold is the setting most likely to need a second try. A recording in a quiet room has a background around -60 dB, so -50 dB is a safe line between silence and speech. A recording with a laptop fan, an air conditioner or traffic outside might have a background of -40 dB. At a -50 dB threshold nothing in it ever counts as silent, so nothing is removed. Choosing Some background noise moves the line to -35 dB. If even that removes nothing, the noise is louder still, and the recording needs noise reduction first.",
      "Tighten speech removes every pause over 0.3 seconds and leaves 0.1 seconds. It suits short social clips where pace matters more than breathing room. For lectures and podcasts it tends to feel rushed, and Every pause over a second is the better start. Only long gaps, which removes pauses over 2 seconds, leaves the speaker's rhythm alone and takes out only dead air.",
      "The tool cannot tell a dramatic pause from a hesitation; both are quiet. It also cannot remove filler words such as um, which are sound. The new length is read from the finished file, since it depends on the recording. Only the first audio track is used, and the file is encoded again in the format you choose.",
    ],
  },
};

export default copy;
