import type { ToolCopy } from '../types';

/** Normalize Audio: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: "Normalize Audio to -16, -14 or -23 LUFS Online | YappyKit",
  seoDescription:
    "Bring an audio file to a standard loudness: -16 LUFS for podcasts, -14 LUFS for music streaming or -23 LUFS for broadcast. Runs in your browser, no upload.",
  heroTitle: "Normalize Audio",
  heroNote:
    "Bring a file to the loudness its destination expects. Choose where it is going, and the level is measured and set for you. Nothing is uploaded.",
  content: {
    howItWorks: [
      "Loudness is measured in LUFS, a scale defined by the EBU R128 and ITU BS.1770 standards. It weights frequencies the way the ear does, so two files at the same LUFS sound equally loud even if their peaks differ.",
      "The page runs ffmpeg's loudnorm filter in your browser. It adjusts the gain as it reads the file so the whole file lands near the target, and it holds true peaks under a ceiling so nothing clips after conversion to MP3 or AAC.",
      "The targets are the ones destinations publish: -16 LUFS for podcasts and spoken audio, -14 LUFS for music streaming services, and -23 LUFS for European broadcast under EBU R128.",
    ],
    steps: [
      "Choose an audio file, or a video for its sound.",
      "Choose where it is going, or type a target in LUFS.",
      "Choose a format, then press Normalize.",
      "Listen to the result and press Download result.",
    ],
    tips: [
      "Normalize every episode or track of a series to the same target, and they will play at the same volume back to back.",
      "Streaming services turn louder tracks down to their target anyway. Mastering much louder than -14 LUFS gains nothing there.",
      "A quiet file brought up to -16 LUFS also brings up its background noise. Record close to the microphone when you can.",
    ],
    faqs: [
      {
        q: "What is the difference between normalizing and turning it up?",
        a: "Turning up adds the same amount to every file. Normalizing measures each file and changes it by whatever amount reaches the target, so a quiet file goes up and a loud one comes down.",
      },
      {
        q: "How close to the target will the result be?",
        a: "Usually within about 1 LU. The filter works in one pass and adjusts as it goes, which suits speech well. Music with very loud and very quiet sections can come out slightly off, and its dynamics are gently evened out.",
      },
      {
        q: "Which target should a podcast use?",
        a: "-16 LUFS is the common recommendation for podcasts and is what this page offers. Some platforms suggest -14 or -19 LUFS; type the number into the target field if yours asks for one.",
      },
    ],
  },
  article: {
    heading: "Why three podcast guests recorded at home all sound different, and how one number fixes it",
    paragraphs: [
      "A podcast host records three guests over a week. One uses a headset close to the mouth, one talks to a laptop microphone across a desk, and one records on a phone in a quiet room. Measured with a loudness meter, the three files come in at about -14, -27 and -21 LUFS. Played in a row, the second guest is so much quieter that listeners reach for the volume, and then the third guest is too loud. Peak level would not catch this: all three files have peaks near the maximum, from a cough or a laugh.",
      "LUFS measures what the ear hears over the whole file. It filters the audio to weight the frequencies the ear is most sensitive to, averages the energy in short blocks, and ignores silent blocks so long pauses do not drag the number down. Two files at -16 LUFS sound about equally loud, which is exactly what a peak meter cannot promise.",
      "Normalizing each file to -16 LUFS here moves the first down by about 2 LU, the second up by about 11 and the third up by about 5. The loudnorm filter does this in one pass. It reads the audio a few seconds ahead, adjusts the gain smoothly so the file lands near the target, and holds true peaks under -1.5 dBTP for the podcast setting. True peak means the level between samples, which is what an MP3 or AAC decoder can produce, so the result does not clip after it is compressed.",
      "The other targets exist because destinations publish them. Music streaming services play tracks at about -14 LUFS and turn louder masters down, so a master pushed to -8 LUFS only loses its dynamics. European broadcasters work to -23 LUFS under EBU R128, with peaks under -1 dBTP. The target field takes any value from -70 to -5 LUFS for the cases in between.",
      "The limits are worth knowing. One pass lands within about 1 LU of the target, not exactly on it; a two-pass measurement would be closer, and this page does not do one. Lifting the quiet guest by 11 LU lifts their room noise by 11 dB too. And normalizing changes level, not tone: a thin laptop microphone still sounds thin, only at the right volume.",
    ],
  },
};

export default copy;
