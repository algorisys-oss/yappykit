import type { ToolCopy } from '../types';

/** Audio Converter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: "Audio Converter: MP3, WAV, M4A and Opus, No Upload | YappyKit",
  seoDescription:
    "Convert audio to WAV, MP3, M4A or Opus in your browser. Choose Voice, Music or Best instead of a bitrate. The file is converted on your device and never uploaded.",
  heroTitle: "Audio Converter",
  heroNote:
    "Pick an audio file, or a video for its sound, and choose the format you need. It is converted in this tab; nothing is uploaded.",
  content: {
    howItWorks: [
      "The page runs ffmpeg, compiled to WebAssembly, inside your browser. The first conversion downloads the engine, about 30 MB, and the browser keeps it for next time.",
      "Your file is read into the engine's memory, decoded, and encoded again in the format you chose. MP3 uses the LAME encoder, M4A uses AAC, Opus is written in an Ogg file with the .opus extension, and WAV is uncompressed 16-bit PCM.",
      "Quality is asked as what the audio is. Voice, Music and Best pick a bitrate for you: 96, 192 or 320 kbps for MP3, 96, 192 or 256 kbps for M4A, and 48, 128 or 192 kbps for Opus.",
    ],
    steps: [
      "Choose an audio file. A video file works too; its soundtrack is converted.",
      "Listen to it in the player to check it is the right file.",
      "Choose the format under Save as, and the quality if it is not WAV.",
      "Press Convert, listen to the result, then press Download result.",
    ],
    tips: [
      "For a voice memo or a podcast, Voice is enough. Music only sounds better when there is music.",
      "Opus gives the smallest file for the same quality. MP3 is the format that plays everywhere.",
      "If an app asks for WAV, give it WAV. It is large but every editor reads it.",
      "Converting an MP3 to WAV does not bring back detail the MP3 already threw away.",
    ],
    faqs: [
      {
        q: "Is my audio uploaded anywhere?",
        a: "No. The engine runs in this browser tab, and the file is read from your disk into the tab's memory. You can disconnect from the internet after the engine has loaded and the converter still works.",
      },
      {
        q: "Which formats can it read?",
        a: "Anything ffmpeg reads in this build: MP3, M4A and AAC, WAV, FLAC, OGG and Opus, WebM, and the soundtrack of MP4, MOV and MKV videos. If a file cannot be read, the page says so instead of producing an empty file.",
      },
      {
        q: "Why does my converted file sound no better?",
        a: "A conversion cannot add detail that is not in the source. A 128 kbps MP3 saved as WAV or at 320 kbps sounds the same as the MP3; it is only bigger. Convert from the best original you have.",
      },
      {
        q: "What does WAV give me that MP3 does not?",
        a: "WAV stores every sample with no compression, so nothing more is lost. It is about ten times the size of a 192 kbps MP3. Use it when another program will edit the audio further.",
      },
    ],
  },
  article: {
    heading: "Choosing a format by what happens to the file next",
    paragraphs: [
      "A format is easiest to choose from where the file is going. Take a 3 minute voice note recorded on a phone as an M4A of about 2.9 MB. A transcription service asks for WAV. Saved as WAV here, the same 3 minutes is uncompressed 16-bit audio at the phone's own sample rate, so at 48 kHz stereo it is about 33 MB. That size is the price of a format every program reads without a codec. The service gets exactly the samples the phone decoded, and nothing is lost on the way.",
      "Now the same note goes to a colleague over chat. WAV would be wasteful, so MP3 at Voice quality, 96 kbps, makes it about 2.2 MB. The same note as Opus at Voice quality, 48 kbps, is about 1.1 MB and sounds as clear, because Opus was designed for speech at low bitrates. The catch is playback: Opus plays in current browsers, Android and recent Apple systems, but some older car stereos and editing programs do not know it. MP3 plays everywhere, which is why a WAV source is offered as MP3 first.",
      "Every lossy encode throws some detail away, and the losses add up. An MP3 made from an M4A has lost twice: once when the phone made the M4A, and again now. At Music or Best quality the second loss is hard to hear, but it is there. So keep the original, and convert from it each time you need a new format, rather than converting a converted file. WAV is the one exception, because it adds no loss of its own. It is a safe step in the middle of a chain of edits.",
      "Quality is asked as Voice, Music or Best because the bitrate number means different things in different codecs. 128 kbps is a good music setting for Opus and a weak one for MP3. The page keeps a table instead: Voice is 96 kbps for MP3 and M4A and 48 kbps for Opus, Music is 192 kbps for MP3 and M4A and 128 kbps for Opus, and Best is 320, 256 and 192 kbps. For Opus at Voice quality the encoder is also told the audio is speech, which tunes it for voices.",
      "The converter has limits. The whole file is held in the tab's memory, so very long recordings, several hours of WAV, can fail on a phone with little memory. WAV is written as 16-bit, so a 24-bit studio file is reduced to 16-bit. Only the first audio track of a file is converted, and cover art is not carried over. Tags such as title and artist are copied when the target format has a place for them.",
    ],
  },
};

export default copy;
