import type { ToolCopy } from '../types';

/** Audio Joiner: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: "Audio Joiner: Merge MP3, WAV and M4A Files Into One | YappyKit",
  seoDescription:
    "Join several audio files into one, in the order you choose, with an optional pause between them. Mixed formats and video soundtracks work. Nothing is uploaded.",
  heroTitle: "Audio Joiner",
  heroNote:
    "Put several recordings end to end in one file. Add them, set the order, choose a pause between them, and join. Nothing is uploaded.",
  content: {
    howItWorks: [
      "The page runs ffmpeg in your browser and plays the files one after another into a single new file. Files of different formats can be mixed: an MP3, a WAV and the soundtrack of a phone video join as easily as three MP3s.",
      "Files rarely agree on sample rate or channels, so each is converted first. All of them are brought to the highest sample rate among them, so nothing is lowered for another file's sake, and to stereo if any of them is stereo.",
      "A pause between files is added as silence after each file except the last.",
    ],
    steps: [
      "Choose two or more audio files. You can add more at any time, and video files add their sound.",
      "Put them in order with the arrow buttons, and remove any you do not want.",
      "Choose a pause between files, a format, and press Join.",
      "Listen to the result and press Download result.",
    ],
    tips: [
      "Trim each part first with the Audio Trimmer, then join the clean parts.",
      "Normalize each part to the same loudness first, so the joins do not jump in volume.",
      "A half-second pause between separate takes makes the change sound deliberate.",
    ],
    faqs: [
      {
        q: "Can I join files of different formats?",
        a: "Yes. Each file is decoded and converted to a common sample rate and channel layout before joining, so an M4A, a WAV and an MP3 join into one file of the format you choose.",
      },
      {
        q: "Can I join the sound of video files?",
        a: "Yes. Add the video file as you would an audio file. Only its first audio track is used, and a video with no sound is refused with its name.",
      },
      {
        q: "Does it crossfade between files?",
        a: "No. The files are joined end to end, with an optional silence between them. To soften the edges, fade each part with Audio Fade first.",
      },
    ],
  },
  article: {
    heading: "Joining a phone voice memo, a WAV intro and a video's soundtrack into one episode",
    paragraphs: [
      "A volunteer assembles a short community podcast from three pieces: a 15 second intro jingle as a WAV at 44.1 kHz stereo, a 9 minute interview recorded as a phone voice memo, an M4A at 48 kHz mono, and a 2 minute closing message that arrived as a video from a phone. Most joiners want files of one kind. Here all three are added to the list in any order, then moved into place with the arrows, and the total length, 11 minutes 15 seconds, is shown before anything runs.",
      "Joining needs the pieces to agree. A sample rate is how many samples make one second, and a stream at 44.1 kHz glued to one at 48 kHz would play part of the episode at the wrong speed. So each piece is resampled first, to the highest rate in the list, 48 kHz here, which means no piece loses detail for the sake of another. Channels are handled the same way: one of the pieces is stereo, so the mono interview is copied to both sides. The video adds only its sound, taken from its first audio track.",
      "Between pieces, the Pause between files setting adds silence after every file except the last. Half a second between the jingle and the interview makes the change feel deliberate rather than abrupt. No gap suits parts of one recording that were split by accident, which should run straight on.",
      "The joined file is then encoded once in the format you choose. For a podcast that is MP3 at Voice quality, which plays everywhere. If the pieces were recorded at very different levels, the interview quiet and the jingle loud, normalize each one first with Normalize Audio so the episode does not jump in volume at each join.",
      "There are limits. The joiner places files end to end and does not crossfade or overlap them. Every file is read into the tab's memory at once, so a very long set of WAV files can fail on a device with little memory. Each file contributes only its first audio track, and a file with no sound at all is refused by name.",
    ],
  },
};

export default copy;
