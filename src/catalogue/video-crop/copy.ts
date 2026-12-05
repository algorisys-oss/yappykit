import type { ToolCopy } from '../types';

/** Crop Video: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Crop Video: Drag to Keep Part of the Picture | YappyKit',
  seoDescription:
    'Crop a video to the region you drag on a frame, or type the exact pixels. Cut off black bars, a watermark corner or a messy edge. Runs in your browser, no upload.',
  heroTitle: 'Crop Video',
  heroNote:
    'Drag a box on a frame of the video to keep just that part, or type the exact size in pixels. The video is cropped in this tab and is not uploaded.',
  content: {
    howItWorks: [
      'The video is shown paused. Move the Frame slider to any moment, then drag a box over the part you want to keep. Everything outside the box is dimmed.',
      'The box is shown in pixels too, as Left, Top, Width and Height. Type in those fields for an exact crop. Each number is kept even, because H.264 video needs even sizes.',
      'ffmpeg in this tab crops every frame to the box and saves the result as H.264 with AAC sound in an MP4.',
    ],
    steps: [
      'Choose a video file.',
      'Move the Frame slider to a moment that shows what you want to keep.',
      'Drag a box on the picture, or type Left, Top, Width and Height in pixels.',
      'Press Crop video, then download the MP4.',
    ],
    tips: [
      'To cut black bars off a film, drag from just inside one bar to just inside the other, then check another frame with the slider.',
      'Use the slider to check a few moments before saving: something that moves may leave the box later in the clip.',
      'For a fixed shape such as vertical 9:16 or square, the Reels and TikTok resizer is quicker: it crops to the shape and lets you slide the window.',
      'Press Select the whole frame to start again.',
    ],
    faqs: [
      {
        q: 'Can I crop to an exact size?',
        a: 'Yes. Type Width and Height in pixels, and Left and Top for the position. Odd numbers are rounded down to even, which H.264 needs.',
      },
      {
        q: 'Does cropping lose quality?',
        a: 'The part you keep is not scaled, so it keeps its detail. The video is encoded again, at a quality setting chosen to look the same as the source.',
      },
      {
        q: 'Does it work with videos filmed on a phone held upright?',
        a: 'Yes. The box is drawn on the picture as it plays, and the engine turns the video upright before it crops, so the crop lands where you drew it.',
      },
      {
        q: 'Is my video uploaded?',
        a: 'No. The crop runs in ffmpeg compiled to WebAssembly in your browser tab, and the file stays on your device.',
      },
    ],
  },
  article: {
    heading: 'Cropping a video to a box you draw, and why every number is even',
    paragraphs: [
      'Cropping a video is like cropping a photo, with one difference: the box applies to every frame. So the page shows the video paused and gives you a slider to move through it. Drag the box on one frame, then slide to the start, the middle and the end to check that what you want stays inside. A speaker who walks to the edge of the stage at the four minute mark is easy to cut off by accident when you only looked at the first frame.',
      'The box is stored as a share of the picture, not in screen pixels, because the video on your screen is shown at whatever size fits the page. When you press Crop video, the share is turned into pixels of the real frame. A box over the middle half of a 320 × 240 video becomes 160 × 120 pixels starting 80 from the left and 60 from the top. The Left, Top, Width and Height fields show those numbers and accept typed ones, so you can also set an exact crop such as 1080 × 1080 without dragging.',
      'Every number is rounded down to an even one. The usual colour format for H.264 video stores colour at half the resolution of brightness, in blocks two pixels wide and two tall. An odd width cannot be encoded, and an odd starting point shifts the colour by half a pixel against the picture. Rounding down, rather than to the nearest, also means the box never reaches past the edge of the frame. The same rule is used by the Reels and TikTok resizer on this site, which crops to a fixed shape for Reels, Shorts or a square post.',
      'The crop is done by ffmpeg compiled to WebAssembly in your browser tab. The engine downloads once, about 10 MB, and the video is read from your device and saved back to it. A phone video stored on its side is turned upright before the crop, so the box lands where you drew it.',
      'There are limits. The box is the same for the whole video; it cannot follow a moving subject. The crop re-encodes the video, which takes about as long as the video plays on a recent laptop and longer on a phone. The sound is kept, but only the first sound track, and subtitles are dropped. Pixels outside the box are gone from the new file, so keep the original if you might want them later.',
    ],
  },
};

export default copy;
