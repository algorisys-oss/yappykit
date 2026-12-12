import type { ToolCopy } from '../types';

/** Ringtone Maker: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Ringtone Maker: Song to iPhone or Android Ringtone | YappyKit",
  "seoDescription": "Cut the best part of a song into a ringtone, with a fade in and out. Save as M4R for iPhone or MP3 for Android. The song never leaves your device.",
  "heroTitle": "Ringtone maker",
  "heroNote": "Pick a song, choose where the ringtone starts and how long it lasts, and save it as an M4R for iPhone or an MP3 for Android, with a gentle fade at each end. Nothing is uploaded.",
  "content": {
    "howItWorks": [
      "Open a song or any audio file, play it, and pause where the ringtone should begin. Press Start at the playhead, or type the time. Then choose the length: 30 seconds is typical, and an iPhone accepts up to 40.",
      "Fade in and out is on by default. It adds half a second of fade at the start and two seconds at the end, so the ringtone does not start abruptly or cut off in the middle of a note.",
      "Save as M4R for an iPhone, which is the format iOS uses for ringtones, or MP3 for an Android phone. You can play the result on the page before downloading it.",
      "The audio is cut and encoded in your browser by ffmpeg running in WebAssembly. The first time, the engine takes a moment to load. Your song is never uploaded."
    ],
    "steps": [
      "Pick a song.",
      "Play it and press Start at the playhead where the ringtone should begin.",
      "Set the length, and choose M4R for iPhone or MP3 for Android.",
      "Make the ringtone, listen to it, and download it."
    ],
    "tips": [
      "Start just before the chorus or the most recognisable riff.",
      "Shorter ringtones, around 20 seconds, loop more naturally while the phone rings.",
      "Video files work too: the sound is taken from the video.",
      "For a whole short clip, MP3 to M4R converts the file without choosing a start."
    ],
    "faqs": [
      {
        "q": "How do I make a ringtone from a song?",
        "a": "Open the song here, pick the start and the length, and download the ringtone. Choose M4R for an iPhone or MP3 for Android."
      },
      {
        "q": "How do I put an M4R ringtone on my iPhone?",
        "a": "On a Mac, connect the iPhone, open it in Finder and drag the M4R file onto it. On Windows, drag it into the iPhone's Tones in iTunes or Apple Devices. Without a computer, save the file to the Files app and open it in GarageBand, then use Share and Ringtone. Then choose it in Settings, Sounds and Haptics, Ringtone."
      },
      {
        "q": "How do I set an MP3 as a ringtone on Android?",
        "a": "Copy the MP3 to the phone, usually to the Ringtones folder, then choose it in Settings, Sound, Phone ringtone. Many phones also let you pick any file from that screen."
      },
      {
        "q": "Why is the length limited to 40 seconds?",
        "a": "iOS will not accept a ringtone longer than 40 seconds. Android has no such limit, but a ringtone rarely plays longer than that before the call is answered or goes to voicemail."
      }
    ]
  },
  "article": {
    "heading": "Making a ringtone that sounds right",
    "paragraphs": [
      "A good ringtone is short, recognisable and starts at the right moment. The best part of most songs is the hook: the chorus, a riff or the first line people sing along to. Starting the cut just before that point means the phone rings with the part you actually like, not the quiet introduction.",
      "Length matters less than people think. A phone usually rings for 20 to 30 seconds before a call goes to voicemail, and the ringtone loops if it is shorter than that. A 20 to 30 second section that ends cleanly loops well. iPhones go further and refuse any ringtone over 40 seconds, so the length here stops at 40.",
      "Fades make the difference between a clip and a ringtone. Cutting a song at an arbitrary point usually lands in the middle of a sound, which gives a click or an abrupt start. A short fade in removes that, and a longer fade out at the end lets the loop back to the start feel deliberate. Both are on by default and can be turned off.",
      "The two phone systems want different files. An iPhone ringtone is an M4R file: AAC audio in an MP4 container, the same as an M4A song but with the extension iOS looks for. Android plays ordinary MP3 files as ringtones. This tool writes either, at a quality that sounds clean through a phone speaker.",
      "Everything happens on your device. The song is read and encoded by a copy of ffmpeg compiled to WebAssembly, running in your browser, so no music is uploaded anywhere. That also means it works with files you have bought or recorded yourself, without sending them to a server. Listen to the result on the page before you download it, and if the start is a beat early or late, move it and make it again: it only takes a few seconds."
    ]
  }
};

export default copy;
