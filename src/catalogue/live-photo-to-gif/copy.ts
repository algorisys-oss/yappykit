import type { ToolCopy } from '../types';

/** Live Photo to GIF: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Live Photo to GIF: Turn iPhone Live Photos into GIFs | YappyKit",
  "seoDescription": "Turn an iPhone Live Photo into a looping GIF, played through or bounced, sized for chats or the web. Made in your browser; nothing is uploaded.",
  "heroTitle": "Live Photo to GIF",
  "heroNote": "Turn the clip behind an iPhone Live Photo into a GIF that loops forever. Play it forward or bounce it back and forth, and pick a size for chats or the web. Made on this device.",
  "content": {
    "howItWorks": [
      "A Live Photo holds about three seconds of video behind the still. As a GIF, that moment plays anywhere: in chats, in emails, on forums and in documents, with no play button. Drop the .MOV that comes with the Live Photo when you copy it to a computer, and the page makes the GIF.",
      "Choose Forward, or Bounce, which plays the clip forward and then backward. Then pick a size: small for chats, medium for most uses, or large for detail. The GIF loops forever in every case.",
      "The page builds one colour palette for the whole clip, so colours do not flicker from frame to frame, and plays at 12 frames a second, which keeps motion smooth and the file small. GIFs carry no sound.",
      "The work runs in your browser with a video engine that downloads about 10 MB the first time. The clip never leaves your device."
    ],
    "steps": [
      "Copy the Live Photo to your computer; the movie arrives as a .MOV file.",
      "Drop the MOV here.",
      "Choose the motion and the size.",
      "Press Make GIF and download it."
    ],
    "tips": [
      "Bounce makes a short movement into a seamless loop.",
      "Small GIFs are best for chat apps with size limits.",
      "GIFs grow quickly with size; choose Large only when detail matters.",
      "For a video with sound, use Live Photo to Video."
    ],
    "faqs": [
      {
        "q": "How do I make a GIF from a Live Photo?",
        "a": "Copy the Live Photo to a computer, drop the .MOV file here, choose the motion and size, and press Make GIF."
      },
      {
        "q": "Can I do it on the iPhone?",
        "a": "The Photos app can set a Live Photo to Loop or Bounce, but sharing still sends a video or a still. To get a real GIF, save the Live Photo as a video, open this page in Safari and choose the video from your library."
      },
      {
        "q": "Why is my GIF so large?",
        "a": "GIF is an old format with weak compression. A smaller size makes a much smaller file, and Forward makes half the file Bounce does, because Bounce holds every frame twice."
      },
      {
        "q": "Does the GIF have sound?",
        "a": "No. GIF has no audio. If you need the sound, make an MP4 with Live Photo to Video instead."
      }
    ]
  },
  "article": {
    "heading": "Making a good GIF from a Live Photo",
    "paragraphs": [
      "A GIF is the most widely supported moving picture there is. It plays automatically in nearly every chat app, email program, forum and document editor, without a player or a play button. That makes it a natural fit for the short moments a Live Photo captures: a smile breaking, a wave crashing, a dog shaking off water.",
      "Live Photos are stored as two files outside the iPhone: the still and a QuickTime movie, usually in HEVC. Many GIF converters cannot read HEVC, but the engine on this page can, so the MOV goes in exactly as it came off the phone.",
      "GIF images can hold only 256 colours per frame. A careless conversion picks colours frame by frame, which makes skies and skin flicker. This page first studies the whole clip and builds one palette for it, then dithers each frame against that palette with a fine ordered pattern. The result is steady colour and a smaller file, because the pattern compresses well.",
      "Frame rate and size matter most for file size. Twelve frames a second keeps motion smooth for a short clip while halving the frames of a typical 30 frames a second video. The sizes are given as widths: 320 pixels suits chats, 480 is a good general choice, and 720 shows detail at a larger file size. Bounce doubles the length, so it makes a bigger file than Forward. There is no option to repeat the clip inside the GIF, because a GIF already loops forever and repeats would only add weight. A three-second clip at 480 pixels wide comes to a megabyte or a few, depending on how busy the picture is; the result shows the exact size before you download.",
      "Every GIF made here loops forever, which is what people expect of a GIF. The conversion runs in your browser using ffmpeg compiled to WebAssembly, so your Live Photo is never uploaded. Nothing is stored on any server, and closing the tab clears the clip and the GIF from memory. To make another, drop the next MOV."
    ]
  }
};

export default copy;
