import type { ToolCopy } from '../types';

/** MP3 to M4R: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "MP3 to M4R Converter: iPhone Ringtone File | YappyKit",
  "seoDescription": "Convert an MP3, M4A, WAV or video's sound to an M4R iPhone ringtone, cut to the 40-second limit if needed. Converted in your browser, never uploaded.",
  "heroTitle": "MP3 to M4R converter",
  "heroNote": "Turn an MP3 or any audio file into an M4R, the iPhone ringtone format. Files over 40 seconds are cut to the first 40, the most an iPhone accepts. Your file stays on your device.",
  "content": {
    "howItWorks": [
      "M4R is the file type iPhones use for ringtones. Inside, it is AAC audio in an MP4 container, the same as an M4A song; the different extension is what tells iOS it is a ringtone. Renaming an MP3 to .m4r does not work, because the audio inside is still MP3. This tool re-encodes it to AAC.",
      "An iPhone refuses ringtones longer than 40 seconds. If your file is longer, the first 40 seconds are kept, with a short fade at the end, unless you untick the option. To choose which part to keep, use the Ringtone Maker instead.",
      "Any audio the browser engine can read works: MP3, M4A, WAV, FLAC, OGG, and the sound from video files such as MP4 and MOV.",
      "The conversion runs in your browser with ffmpeg compiled to WebAssembly. The first time, the engine takes a moment to load. The file is never uploaded."
    ],
    "steps": [
      "Pick an MP3 or other audio file.",
      "If it is over 40 seconds, keep or untick Keep the first 40 seconds.",
      "Press Convert to M4R and listen to the result.",
      "Download the M4R and add it to your iPhone."
    ],
    "tips": [
      "On a Mac, drag the M4R onto your iPhone in Finder to add it to Tones.",
      "On the iPhone itself, open the file in GarageBand and share it as a ringtone.",
      "Keep ringtones under 30 seconds if you also want to use them as alert tones.",
      "Pick the most recognisable part of a song with the Ringtone Maker."
    ],
    "faqs": [
      {
        "q": "How do I convert MP3 to M4R?",
        "a": "Open the MP3 here and press Convert to M4R. The audio is re-encoded to AAC and saved with the .m4r extension iPhones use for ringtones."
      },
      {
        "q": "Can I just rename .mp3 to .m4r?",
        "a": "No. The file would still contain MP3 audio, and iOS expects AAC. It has to be converted, which is what this tool does."
      },
      {
        "q": "Why was my ringtone cut to 40 seconds?",
        "a": "iPhones will not accept ringtones longer than 40 seconds. Untick Keep the first 40 seconds to convert the whole file anyway, for example to use it somewhere else."
      },
      {
        "q": "How do I add the M4R to my iPhone?",
        "a": "On a Mac, connect the iPhone and drag the file onto it in Finder. On Windows, use iTunes or Apple Devices. Without a computer, save it to Files and open it in GarageBand, then Share, Ringtone. Then choose it in Settings, Sounds and Haptics."
      }
    ]
  },
  "article": {
    "heading": "What an M4R file is, and why renaming is not enough",
    "paragraphs": [
      "iPhones have always been particular about ringtones. They will not use an MP3 directly, and they only list files in the ringtone picker if they arrive as M4R files through Finder, iTunes, Apple Devices or GarageBand. The M4R format itself is simple: it is an MPEG-4 audio file with AAC audio inside, exactly like the M4A files Apple uses for music, but with an extension that marks it as a ringtone.",
      "That is why the common trick of renaming a file to .m4r only works for files that were already AAC. An MP3 renamed to .m4r still holds MP3 audio, which iOS does not expect, and the ringtone either fails to import or does not play. Converting means decoding the MP3 and encoding the sound again as AAC, which this tool does with ffmpeg in your browser.",
      "The 40-second limit is the other catch. iOS refuses ringtones longer than that, and alert tones are limited to 30. When a file is longer, this tool keeps the first 40 seconds by default and fades out the last second and a half, so the cut does not end abruptly. If the best part of the song is later, the Ringtone Maker lets you pick exactly where to start.",
      "Quality is not a concern at ringtone length. The audio is encoded at 192 kbit/s AAC, which is transparent for most music and well beyond what a phone speaker can reproduce. A 40-second ringtone comes out at about a megabyte.",
      "Once you have the file, adding it is the last step. On a Mac, connect the phone and drag the M4R onto it in Finder; it appears under Tones. On Windows, iTunes or the Apple Devices app does the same. On the phone alone, GarageBand can import an audio file and export it as a ringtone. After that, the ringtone is listed in Settings, Sounds and Haptics, Ringtone."
    ]
  }
};

export default copy;
