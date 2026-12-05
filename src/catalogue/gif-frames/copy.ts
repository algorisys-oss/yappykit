import type { ToolCopy } from '../types';

/** GIF Frame Extractor: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'GIF Frame Extractor: Save GIF Frames as PNG | YappyKit',
  seoDescription:
    'Split an animated GIF into its frames and save each one as a PNG, or all of them in a ZIP. Each frame is the whole picture as it showed. No upload needed.',
  heroTitle: 'GIF Frame Extractor',
  heroNote:
    'Choose an animated GIF to see how many frames it has, then save every frame as a PNG in a ZIP, or just the one you want. The GIF is not uploaded.',
  content: {
    howItWorks: [
      'As soon as you choose a GIF, its frame count, size and timing are read from the file\'s headers, so you see what you will get before anything heavy loads.',
      'ffmpeg in this tab then decodes the GIF and writes each frame as a PNG. Many GIFs store only the part of each frame that changed; each PNG here is the whole picture as it showed at that moment.',
      'Every frame appears on the page with its start time and its own download link, and all of them come together in one ZIP.',
    ],
    steps: [
      'Choose a GIF file.',
      'Check the frame count, size and length shown.',
      'Press Extract frames.',
      'Download all frames as a ZIP, or click any single frame to save just that one.',
    ],
    tips: [
      'To use one moment of a GIF as a still picture, extract the frames and download the one you want.',
      'The frame names are numbered with leading zeros, such as cat-frame-05.png, so a folder lists them in order.',
      'To change frames and put them back together, edit the PNGs and add them to the GIF Maker in the same order.',
      'Each frame\'s start time is shown under it, worked out from the delays stored in the GIF.',
    ],
    faqs: [
      {
        q: 'Why do my frames look complete when the GIF stores only the changes?',
        a: 'GIFs often save space by storing just the rectangle that changed. ffmpeg draws each one over the frames before it, the way a browser does, so every PNG is the full picture.',
      },
      {
        q: 'Is the GIF uploaded?',
        a: 'No. The headers are read in this tab, and the frames are decoded by ffmpeg compiled to WebAssembly, also in this tab.',
      },
      {
        q: 'Why is there a limit of 2,000 frames?',
        a: 'Every frame becomes a full-size PNG kept in the tab\'s memory until you download it. Past 2,000 frames that can run out of memory, especially on a phone.',
      },
      {
        q: 'Can it extract frames from an animated WebP or a video?',
        a: 'No, only GIF. For a video, the contact sheet tool saves frames from across it, and the frame tool saves the exact one you choose.',
      },
    ],
  },
  article: {
    heading: 'Getting whole frames out of a GIF that only stores what changed',
    paragraphs: [
      'An animated GIF looks like a short video, but inside it is a list of pictures, each with a delay saying how long to show it. That makes taking it apart sound easy: write out each picture. The catch is that many GIFs do not store whole pictures. To save space, the second frame may hold only the small rectangle where something moved, and the player is expected to draw it over what was already on screen. Save that rectangle on its own and you get a fragment, a blinking eye floating on nothing.',
      'This page asks ffmpeg to play the GIF the way a browser does. Each stored piece is drawn over the frames before it, following the rules the GIF sets for clearing or keeping the previous frame, and the full result is saved. So every PNG is the complete picture as it looked at that moment. The frames are written as they come, without being repeated or dropped to fit a steady frame rate, because a GIF\'s delays are often uneven: a pause on the punchline frame is common.',
      'Before the engine loads, the page reads the GIF\'s headers itself. That takes milliseconds and gives the frame count, the size and each frame\'s delay, so you know what you are about to get. For a 3 frame GIF with delays of 0.33, 0.34 and 0.33 seconds, the frames start at 0, 0.33 and 0.67 seconds, and each one is listed with that time. The frames are named with the GIF\'s name and a padded number, so they sort in order in any folder, and they are zipped by a background worker without compression, since PNGs are already compressed.',
      'Everything happens in your browser tab. The engine is ffmpeg compiled to WebAssembly, about 10 MB to download the first time, and the GIF never leaves your device.',
      'There are limits. Only GIF files are read; animated WebP and APNG are not. A GIF with more than 2,000 frames is refused, because every frame is held as a full-size PNG until you download it. Transparent pixels stay transparent in the PNGs, so a frame may look different on a dark page than in the GIF on a white one. And a damaged GIF that browsers still play may stop early here, because the engine is stricter about broken data than a browser is.',
    ],
  },
};

export default copy;
