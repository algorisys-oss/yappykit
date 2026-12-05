import type { ToolCopy } from '../types';

/** Audio Pitch: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: "Change Audio Pitch Without Changing Speed, in Semitones | YappyKit",
  seoDescription:
    "Shift the pitch of a song or voice up or down by semitones and keep its length. Change a song's key, or move a voice up an octave. Runs in your browser.",
  heroTitle: "Change Audio Pitch",
  heroNote:
    "Move a song or a voice up or down in pitch and keep its length. Choose a step, or type the semitones. Nothing is uploaded.",
  content: {
    howItWorks: [
      "The page shifts the pitch in two steps, both in ffmpeg in your browser. First the audio is played faster or slower, like a tape, which moves the pitch and changes the length. Then its tempo is stretched back to the original length without touching the pitch.",
      "One semitone is a frequency ratio of the twelfth root of two, about 1.0595. Twelve semitones double the frequency, which is one octave.",
      "The range is one octave down to one octave up, in steps as small as a tenth of a semitone.",
    ],
    steps: [
      "Choose an audio file, or a video for its sound.",
      "Choose a step, such as Whole step up, or type the semitones.",
      "Choose a format and press Shift pitch.",
      "Listen to the result and press Download result.",
    ],
    tips: [
      "To sing a song in a lower key, try one or two semitones down first.",
      "Instruments tuned to A = 432 Hz are about 0.32 semitones below standard A = 440 Hz. Type -0.3 to get close.",
      "Small shifts of one or two semitones sound natural. Bigger shifts on voices sound like a different person.",
    ],
    faqs: [
      {
        q: "Does the length change?",
        a: "No. The speed change and the tempo stretch cancel out, so the result is as long as the original, to within a few milliseconds.",
      },
      {
        q: "Why does a voice shifted up an octave sound like a cartoon?",
        a: "A voice has resonances, called formants, that come from the shape of the throat and mouth. This method moves them with the pitch, so the voice sounds like a smaller person. Tools that keep formants in place need a different algorithm than this one.",
      },
      {
        q: "How do I change a song from C to D?",
        a: "C to D is two semitones up, a whole step. Choose Whole step up. Each key on a piano, black or white, is one semitone.",
      },
    ],
  },
  article: {
    heading: "Moving a backing track down a whole step for a singer",
    paragraphs: [
      "A singer has a backing track in E, and the top notes are just out of reach. Dropping it to D, a whole step or two semitones lower, puts the highest note within range. Choosing Whole step down does that. Every note in the track moves down by the same ratio, the twelfth root of two squared, about 0.891, so an E at 329.6 Hz becomes a D at 293.7 Hz, and the song's length stays the same.",
      "The pitch change is made in two steps that undo each other's side effects. The first is a tape-style speed change: the audio is relabelled with a sample rate 0.891 times the original, so it plays slower and lower. That moves every pitch down by exactly two semitones, but it also makes the track about 12 percent longer. The second step is a tempo change that shortens it back to the original length without moving the pitch, by laying short overlapping windows of the sound closer together. The tempo is worked out from the actual sample rate used, after rounding it to a whole number, so the length comes back to within a few milliseconds.",
      "Small shifts sound natural. One or two semitones on a backing track is hard to tell from a recording made in that key. Larger shifts show the method's limits. A voice moved up four or five semitones starts to sound smaller, because the resonances of the throat and mouth, the formants, move along with the pitch. An octave up gives the cartoon voice everyone knows. Keeping formants fixed needs a more complex algorithm than this page uses.",
      "The steps on offer are the ones musicians ask for: a half step, a whole step and an octave each way. The semitones field takes anything from -12 to 12 in tenths, which covers tuning changes too. A track tuned to A = 432 Hz is about 0.32 semitones below the usual A = 440 Hz.",
      "The limits are an octave each way, formants that move with the pitch, and some softening of sharp drum hits from the tempo step, which grows with larger shifts. The first audio track only is used, and the file is encoded again in the format you choose.",
    ],
  },
};

export default copy;
