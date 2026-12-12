import type { ToolCopy } from '../types';

/** Video to ASCII Art: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Video to ASCII Art: Play and Record Videos as Text | YappyKit",
  "seoDescription": "Play any video as ASCII art in your browser, choose the characters and look, then record it as a video, or copy a frame as text. Nothing is uploaded.",
  "heroTitle": "Video to ASCII art",
  "heroNote": "Play a video as moving ASCII art: green screen, white on black or black on white, with the detail you choose. Record the ASCII version as a video, or copy any frame as text.",
  "content": {
    "howItWorks": [
      "Pick a video and press play. Every frame is shrunk to one pixel per character and each pixel's brightness picks a character, from a space for the darkest parts up to a dense @ or block for the brightest. The ASCII art updates live as the video plays.",
      "Characters across sets the detail: more characters show more of the picture but each is smaller. Choose classic characters, solid blocks, or a detailed set of 70 characters, and a look: green screen, white on black, or black on white.",
      "Record ASCII video plays the video from the start and records the ASCII version until the end, then saves it as a WebM or MP4, depending on the browser. The recording has no sound. You can also copy the current frame as text or save it as a PNG.",
      "Everything happens in your browser. The video is played locally and never uploaded."
    ],
    "steps": [
      "Pick a video.",
      "Press play and adjust the characters across, character set and look.",
      "Press Record ASCII video to save the whole thing.",
      "Or pause on a frame and copy it as text or save it as a PNG."
    ],
    "tips": [
      "Videos with strong contrast and simple shapes look best: silhouettes, dance, animation.",
      "Around 100 characters across is a good balance between detail and readability.",
      "Green screen gives the classic old-terminal look.",
      "Paste a copied frame into a code block, where a monospace font keeps it aligned."
    ],
    "faqs": [
      {
        "q": "How do I turn a video into ASCII art?",
        "a": "Open the video here and press play. The ASCII version plays beside it. Press Record ASCII video to save it as a video file."
      },
      {
        "q": "Does the ASCII video have sound?",
        "a": "No. The recording captures only the ASCII picture. Add the sound back in a video editor if you need it."
      },
      {
        "q": "What video formats work?",
        "a": "Any video your browser can play, which usually includes MP4 (H.264) and WebM. If a video will not play, convert it to MP4 with the Video Converter first."
      },
      {
        "q": "Is my video uploaded?",
        "a": "No. The video is played and converted in your browser, and the recording is saved on your device."
      }
    ]
  },
  "article": {
    "heading": "Moving pictures made of characters",
    "paragraphs": [
      "ASCII art predates graphics. When computers and terminals could only show text, people drew pictures with letters and symbols, choosing denser characters for darker or brighter areas. Animated ASCII followed, and became a long-running joke and art form: films replayed in terminals, music videos rebuilt from characters, and demos showing off what a text screen could do.",
      "Turning video into ASCII uses the same idea once per frame. The frame is shrunk until each pixel corresponds to one character cell. Because a character is about twice as tall as it is wide, the picture is squashed vertically to compensate, otherwise everything would look stretched. Each cell's brightness then picks a character from a ramp running from sparse to dense, such as a space, a dot, a colon, up to a hash and an at sign.",
      "Light and dark have to be chosen carefully. On a dark background, dense characters look bright, so bright parts of the video should get dense characters. On white paper the opposite is true. Each look here sets the ramp the right way round, which is why green screen and black on white show the same video correctly.",
      "The conversion runs every time the browser shows a new frame. Shrinking a frame to at most 160 by 90 cells and choosing characters is quick, so it keeps up with ordinary video in real time. Recording uses the browser's own MediaRecorder to capture the canvas the characters are drawn on, at 30 frames a second, and saves the result as a video file.",
      "There are limits worth knowing. The recording runs in real time, so a five-minute video takes five minutes to record, and it carries no sound. The detail is limited by the number of characters: faces and text in the video become hard to read below about 80 characters across, while simple, high-contrast scenes look striking at any size."
    ]
  }
};

export default copy;
