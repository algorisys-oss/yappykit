import type { ToolCopy } from '../types';

/** Live Photo to Video: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Live Photo to Video: iPhone MOV to MP4, Loop or Bounce | YappyKit",
  "seoDescription": "Turn the video half of an iPhone Live Photo into an MP4 that plays anywhere, once, looped or bounced. Converted in your browser; nothing is uploaded.",
  "heroTitle": "Live Photo to video",
  "heroNote": "Turn the short clip behind an iPhone Live Photo into an MP4 that plays on any phone, computer or chat app. Play it once, loop it, or bounce it forward and back. Converted on this device.",
  "content": {
    "howItWorks": [
      "On an iPhone a Live Photo looks like one picture, but it is a still and a three-second movie. When you copy it to a computer, the movie arrives as its own .MOV file next to the photo, usually encoded in HEVC, which Windows, Android, many browsers and some chat apps will not play.",
      "Drop the MOV here and the page re-encodes it as H.264 MP4, the format that plays almost everywhere, with its sound. Choose Loop to play it three times, or Bounce to play it forward and then backward, like a Boomerang, without sound.",
      "The work is done by a video engine that runs in your browser. The first time, it downloads about 10 MB; after that it is cached. The clip never leaves your device.",
      "This page is made for Live Photos, which are a few seconds long. For longer clips, the Video Converter and Video to GIF tools have no such limit."
    ],
    "steps": [
      "Copy the Live Photo to your computer; the movie arrives as a .MOV file.",
      "Drop the MOV here.",
      "Choose Play once, Loop 3 times or Bounce.",
      "Press Make MP4 and download the result."
    ],
    "tips": [
      "On the iPhone, Share and then Save as Video also gives you the clip; this page then makes it play anywhere.",
      "Bounce works best on clips with clear motion, like a wave or a jump.",
      "Sharing to Android friends? H.264 plays where HEVC often does not.",
      "For a GIF instead, use Live Photo to GIF."
    ],
    "faqs": [
      {
        "q": "How do I turn a Live Photo into a video?",
        "a": "Copy the Live Photo to a computer, where its movie part is a .MOV file. Drop that file here and press Make MP4. You get an H.264 MP4 that plays almost anywhere."
      },
      {
        "q": "Where is the video part of a Live Photo?",
        "a": "When you import Live Photos with the Photos app, a cable, AirDrop to a Mac or iCloud for Windows, each one becomes a .HEIC or .JPG still and a .MOV movie with the same name. The MOV is the one to drop here."
      },
      {
        "q": "Why won't my Live Photo MOV play?",
        "a": "iPhones record it in HEVC (H.265), which many browsers, Windows without an extension and Android apps cannot play. Converting it to H.264 fixes that."
      },
      {
        "q": "Is my Live Photo uploaded?",
        "a": "No. The conversion runs in your browser on this device. Nothing is sent anywhere."
      }
    ]
  },
  "article": {
    "heading": "What a Live Photo is made of",
    "paragraphs": [
      "Apple introduced Live Photos in 2015. When the feature is on, the camera keeps recording for a moment before and after you press the shutter, and saves about three seconds of video with the photo. On the iPhone the two appear as one item: press the photo and it moves.",
      "Outside Apple's apps, the pairing falls apart. Import Live Photos to a computer and each becomes two files that share a name, such as IMG_1234.HEIC and IMG_1234.MOV. The MOV is an ordinary QuickTime movie, but recent iPhones encode it in HEVC, also called H.265. HEVC is efficient, but support for it outside Apple devices is patchy: Firefox does not play it, Windows needs a paid extension, and many Android phones and messaging apps refuse it.",
      "The safe choice for sharing is H.264, the codec used by almost every phone, browser and social network for more than a decade. This page re-encodes the MOV to H.264 MP4 at high quality, keeps the frame size up to 1920 pixels on the long side, and keeps the sound. It also moves the index to the start of the file so the video starts playing at once when posted online.",
      "Two extra effects make short clips more fun to share. Loop plays the clip three times in one file, so it does not end before anyone notices it. Bounce plays it forward and then in reverse, the effect Instagram calls Boomerang, which turns a small movement into a smooth back and forth. Reversed audio sounds strange, so Bounce leaves the sound out.",
      "Everything happens in your browser. The engine is ffmpeg compiled to WebAssembly; the first visit downloads it, and later visits reuse it. The clip itself is read and written on your device, so a private moment stays private. Close the tab and nothing remains behind."
    ]
  }
};

export default copy;
