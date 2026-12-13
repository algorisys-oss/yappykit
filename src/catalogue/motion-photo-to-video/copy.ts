import type { ToolCopy } from '../types';

/** Motion Photo to Video: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Motion Photo to Video: Get the MP4 from Android Photos | YappyKit",
  "seoDescription": "Pull the short video out of a Google Pixel or Samsung Motion Photo, at original quality, with no re-encoding. Several at once, in your browser.",
  "heroTitle": "Motion Photo to video",
  "heroNote": "Pull the short video out of an Android Motion Photo from a Pixel, Samsung or other phone. The clip is copied out at its original quality, with no re-encoding, and the photo never leaves this device.",
  "content": {
    "howItWorks": [
      "Android phones save Motion Photos as one file: a normal JPEG picture with a few seconds of MP4 video tucked in after it. Most apps on a computer only see the picture. This page finds the video inside and gives it back to you as an MP4.",
      "Nothing is re-encoded. The video is already a finished MP4 inside the photo, so the page copies those bytes out exactly. That makes it instant and lossless, and the result has the same quality and sound the phone recorded.",
      "Drop several photos at once. Each one shows its clip with a player and a download button, or a short note if it has no video, which happens when the motion was removed by editing or by an app that strips it on upload.",
      "Some phones record the clip in HEVC, which some browsers cannot play. The file is still intact; download it, or convert it to H.264 with Live Photo to Video. Everything happens on your device."
    ],
    "steps": [
      "Copy the Motion Photos from your phone to your computer, keeping the original files.",
      "Drop one or more of them here.",
      "Watch each clip in the page.",
      "Download the MP4s you want."
    ],
    "tips": [
      "Copy originals over a cable or from Google Photos' Download; some sharing apps strip the motion.",
      "Google Pixel files are often named PXL_..._MP.jpg; older ones start with MVIMG.",
      "Samsung Motion Photos work too, in JPEG or HEIC.",
      "The photo itself is unchanged; this only reads it."
    ],
    "faqs": [
      {
        "q": "How do I get the video from a Motion Photo?",
        "a": "Copy the original photo to your computer and drop it here. The page finds the MP4 inside and gives you a download, at original quality."
      },
      {
        "q": "Which phones are supported?",
        "a": "Google Pixel Motion Photos (including older MVIMG files), Samsung Motion Photos and other Android phones that follow Google's Motion Photo format."
      },
      {
        "q": "Why does it say there is no video?",
        "a": "The photo may be an ordinary still, or the motion was removed. Editing a Motion Photo, or sending it through apps that compress photos, often keeps only the picture."
      },
      {
        "q": "Is the video re-compressed?",
        "a": "No. The MP4 is copied out byte for byte, so the quality is exactly what your phone recorded."
      }
    ]
  },
  "article": {
    "heading": "How a Motion Photo hides its video",
    "paragraphs": [
      "Google introduced Motion Photos on Pixel phones in 2017, and Samsung has a similar feature. When it is on, the camera keeps a short buffer of video around the moment you press the shutter, then saves it together with the photo. Unlike an iPhone Live Photo, which is two files, a Motion Photo is a single file.",
      "The trick is that a JPEG viewer stops reading at the end-of-image marker. Anything after it is ignored. The camera writes the picture first and appends a complete MP4 file after it. To a normal viewer the file is simply a photo; to the gallery app that knows where to look, it is a photo and a video.",
      "To say where the video starts, the camera writes a small note in the photo's XMP metadata. Older Pixel files use a value called MicroVideoOffset, the number of bytes from the end of the file to the start of the video. Newer files describe a container with a list of items, and the MotionPhoto item gives the video's length. Samsung writes a marker, MotionPhoto_Data, just before its video.",
      "This page reads those notes and checks that each points at the start of a real MP4. Some apps rewrite the metadata without updating the offsets, so when the notes are missing or wrong, the page scans the file for an MP4 header after the picture instead. The clip it finds is copied out as is. Nothing is decoded or re-encoded, so it is instant and exactly as good as the original.",
      "If the file has no video, the motion was probably lost on the way. Editing tools, messaging apps and social networks often save a new JPEG with only the picture. Copying the original from the phone, or using Download in Google Photos, keeps the video. The photo you drop is only read, never changed."
    ]
  }
};

export default copy;
