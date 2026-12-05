import type { ToolCopy } from '../types';

/** Audio Volume: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: "Change Audio Volume: Make an MP3 Louder or Quieter | YappyKit",
  seoDescription:
    "Make an audio file louder or quieter by choosing how it should sound, such as Twice as loud. A limiter keeps the peaks from clipping. Nothing is uploaded.",
  heroTitle: "Change Audio Volume",
  heroNote:
    "Make a recording louder or quieter. Choose how it should sound, or type an exact change in decibels. The file stays on your device.",
  content: {
    howItWorks: [
      "The page runs ffmpeg in your browser and multiplies every sample by the same amount. A change is measured in decibels, and every 10 dB sounds about twice as loud, or half as loud, to a listener.",
      "The presets are named for what you will hear. Twice as loud is +10 dB, A little louder is +4 dB, A little quieter is -4 dB, and Half as loud is -10 dB.",
      "Raising the volume can push the loudest moments past the maximum a file can hold. With Keep peaks from clipping on, a limiter holds those peaks just under the maximum instead of cutting them flat.",
    ],
    steps: [
      "Choose an audio file, or a video for its sound.",
      "Choose how it should sound, or type the change in decibels.",
      "Leave Keep peaks from clipping on unless you have a reason to turn it off.",
      "Press Change volume, listen to the result, and press Download result.",
    ],
    tips: [
      "If you want every file at the same loudness, use Normalize Audio instead. It measures the file first.",
      "A quiet recording made louder also makes its hiss and hum louder.",
      "Lower a music bed by 10 to 15 dB to sit under a voice.",
      "Listen to the loudest part of the result, not the start, to check for distortion.",
    ],
    faqs: [
      {
        q: "Why is Twice as loud +10 dB and not +6 dB?",
        a: "+6 dB doubles the signal's level, but people hear about +10 dB as twice as loud. The presets follow what you hear. The exact field takes any value if you need +6 dB.",
      },
      {
        q: "What is clipping?",
        a: "A file has a maximum level. A sample pushed past it is cut flat at the maximum, which sounds like crackle on the loud parts. The limiter prevents it by turning down only those peaks, briefly.",
      },
      {
        q: "Does it change the quality?",
        a: "The change in level is exact. The file is encoded again in the format you choose, so an MP3 goes through one more round of compression. Save as WAV to avoid that.",
      },
    ],
  },
  article: {
    heading: "Making a quiet lecture recording loud enough to hear on a bus",
    paragraphs: [
      "A student records a lecture from the back of the hall. On headphones it is too quiet to follow over traffic. Choosing Twice as loud raises every sample by 10 dB, which is about three times the signal level and sounds about twice as loud. That rule of thumb, 10 dB for a doubling of what you hear, is why the presets are in steps the ear notices: 4 dB is a small but clear change, and 10 dB is a big one.",
      "The risk is the loudest moments. Suppose the lecturer is quiet for most of the hour but laughs into the microphone at minute 23, and that laugh already peaks at 3 dB below the maximum. Raising everything by 10 dB pushes the laugh 7 dB past the maximum, and a digital file cannot hold that. Without protection the tops of those waves are cut flat, and the laugh turns into a burst of crackle. With Keep peaks from clipping on, a limiter watches the level a few milliseconds ahead and turns down only those few peaks, just enough to stay under the maximum. The rest of the lecture is untouched.",
      "If the result still sounds uneven, with some parts loud and some quiet, more gain will not fix it. That needs a target loudness rather than a fixed change. Normalize Audio measures the file and adjusts it to a standard level, which suits a podcast or a set of files that should play at the same volume.",
      "Going the other way is simpler. Half as loud lowers everything by 10 dB and can never clip. That is useful for a music bed under a voice, or for a notification sound that startles people. A change of -20 dB or more makes a sound faint but still audible.",
      "There are honest limits. Raising the volume raises everything, including hiss, hum and room noise, so a noisy recording becomes loud and noisy. The limiter can hold back short peaks but a very large boost on music that is already loud will sound squashed. The file is decoded and encoded again, so choose WAV if it will be edited further.",
    ],
  },
};

export default copy;
