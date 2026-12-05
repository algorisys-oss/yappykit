import type { ToolCopy } from '../types';

/** Resize Video: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Resize Video to 1080p, 720p, 480p or Half Size | YappyKit',
  seoDescription:
    'Make a video smaller in pixels: 1080p, 720p, 480p, half size or a width you type. Proportions are kept and sizes stay even. Runs in your browser, no upload.',
  heroTitle: 'Resize Video',
  heroNote:
    'Pick the size you want, such as 720p or half size, and the exact dimensions are worked out for you, in proportion. The video is resized in this tab and is not uploaded.',
  content: {
    howItWorks: [
      'You pick a size by its usual name. 720p means the short side is 720 pixels, so a wide 1920 × 1080 clip becomes 1280 × 720 and the same clip filmed upright becomes 720 × 1280.',
      'The page shows the size before and after, worked out from the picture as it plays, with rotation applied. Both sides are kept even, because H.264 video needs that.',
      'The video is scaled with a sharp filter and saved as H.264 with AAC sound in an MP4, by ffmpeg running in this tab.',
    ],
    steps: [
      'Choose a video file.',
      'Pick 1080p, 720p, 480p, Half size, or A width and type the width in pixels.',
      'Check the new size shown under the choices.',
      'Press Resize video, then download the MP4.',
    ],
    tips: [
      '720p is a good size for chat apps and email: it looks sharp on a phone and is roughly half the data of 1080p.',
      'Half size is the quickest way to shrink a screen recording from a high resolution display.',
      'Resizing alone does not set a file size. To hit a size such as under 25 MB, use the video compressor, which picks the size and quality for you.',
      'Choices that would make the video larger are refused, with the reason, because enlarging adds pixels but no detail.',
    ],
    faqs: [
      {
        q: 'Does 720p mean 1280 × 720?',
        a: 'For a wide video, yes. The number is the short side, so an upright phone video at 720p is 720 × 1280. The page shows the exact result before you start.',
      },
      {
        q: 'Can it make a video bigger?',
        a: 'No. Enlarging a video invents pixels without adding detail, and makes the file larger. The page explains this when a choice is not smaller than the source.',
      },
      {
        q: 'Why are the numbers sometimes one pixel off what I typed?',
        a: 'H.264 video in the common colour format needs even widths and heights, so each side is rounded to the nearest even number. A width of 201 becomes 202.',
      },
      {
        q: 'Is my video uploaded?',
        a: 'No. ffmpeg runs as WebAssembly in your browser tab, and the video is read from and saved to your device.',
      },
    ],
  },
  article: {
    heading: 'What 720p means for a tall video, and why resizing never goes up',
    paragraphs: [
      'Video sizes have names that came from television: 480p, 720p, 1080p. The number is the count of lines from top to bottom of a wide picture, so 720p is 1280 × 720 and 1080p is 1920 × 1080. Phones changed the picture without changing the names. An upright phone video at "1080p" is 1080 wide and 1920 tall, and people still call it 1080p. So this page treats the number as the short side of the picture, whichever way up it is. Ask for 720p from an upright 1080 × 1920 clip and you get 720 × 1280, still upright, rather than a squashed 1280 × 720.',
      'Working out the size has two more details. First, the page uses the size the video plays at, not the size it is stored at. A phone video stored as 1920 × 1080 with a rotation flag plays as 1080 × 1920, and ffmpeg turns it upright before scaling, so the numbers on the page match the file you get. Second, every width and height is rounded to an even number. The usual colour format for H.264 stores colour at half resolution, so an odd size cannot be encoded; half of 1000 × 562 is 500 × 281, and the page makes it 500 × 282.',
      'Resizing here only goes down. A video scaled from 720p up to 1080p has more pixels but no more detail: the extra pixels are guesses between the real ones, and the file gets larger for nothing. If a choice is not smaller than the source, the page says so instead of doing it. Each frame is scaled with the Lanczos filter, which keeps edges and text sharper than a simple average, and the result is encoded as H.264 at a quality that looks the same as the source, with the sound as AAC, in an MP4 that plays everywhere.',
      'The work is done by ffmpeg compiled to WebAssembly in your browser tab. The engine is about 10 MB to download the first time, and the video is never uploaded.',
      'There are limits. Resizing always re-encodes, so it takes about as long as the video plays on a recent laptop, and longer on a phone or for 4K sources. It is not a way to reach an exact file size; smaller frames usually mean a smaller file, but how much depends on the content. Only the first sound track is kept, and subtitles are dropped. Very large files may not fit in a browser tab\'s memory on a phone.',
    ],
  },
};

export default copy;
