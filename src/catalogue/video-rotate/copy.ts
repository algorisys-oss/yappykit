import type { ToolCopy } from '../types';

/** Rotate & Flip Video: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Rotate Video 90, 180 or 270 Degrees, or Flip It | YappyKit',
  seoDescription:
    'Turn a sideways or upside-down video the right way up, or mirror it. MP4 and MOV can be turned losslessly in seconds. Runs in your browser; nothing is uploaded.',
  heroTitle: 'Rotate & Flip Video',
  heroNote:
    'Turn a video a quarter or half turn, or mirror it, and see the result on the video before you save. MP4 and MOV files can be turned without re-encoding. The file is not uploaded.',
  content: {
    howItWorks: [
      'There are two ways to turn a video. MP4 and MOV files carry a rotation flag that tells players which way up to show the picture, and changing only the flag copies the video untouched. Or the picture itself can be re-encoded turned.',
      'For an MP4 or MOV you choose between the two, and the page says what each one means. WebM and MKV have no flag that browsers read, and a mirror cannot be written as one, so those always re-encode, to H.264 in an MP4.',
      'The preview turns the playing video with the same choice the engine uses, so what you see is what you get. The work runs in ffmpeg inside this tab.',
    ],
    steps: [
      'Choose a video file.',
      'Pick a turn, and tick a flip if you want a mirror image. The preview turns as you choose.',
      'For an MP4 or MOV, choose Change the rotation flag or Turn the pixels.',
      'Press Rotate video and download the result.',
    ],
    tips: [
      'A video filmed with the phone held sideways but shown upright needs 90° clockwise or counterclockwise. Check the preview before saving.',
      'Change the rotation flag is right for sharing to phones, browsers and most apps. Choose Turn the pixels if the video goes into an editor or an old player that showed it sideways before.',
      'Flip left to right fixes a front camera video where the writing came out backwards.',
      'Turning a phone video that already plays upright adds to its rotation; the page accounts for the flag it already has.',
    ],
    faqs: [
      {
        q: 'Does rotating lose quality?',
        a: 'Not with Change the rotation flag: the video is copied bit for bit and only the flag changes. Turn the pixels re-encodes at a quality chosen to look the same as the source, so the loss is not visible in normal viewing.',
      },
      {
        q: 'Why do some players still show my video sideways?',
        a: 'Those players ignore the rotation flag and show the picture as it is stored. Run the video through again with Turn the pixels, and it plays the right way up everywhere.',
      },
      {
        q: 'Why can a WebM not be rotated losslessly?',
        a: 'WebM and MKV have no rotation setting that browsers obey, so the only way to turn the picture is to encode it again. The result is saved as H.264 in an MP4.',
      },
      {
        q: 'Is my video uploaded?',
        a: 'No. The work runs in ffmpeg compiled to WebAssembly in this browser tab, and the file never leaves your device.',
      },
    ],
  },
  article: {
    heading: 'Turning a video with a flag or with the pixels, and when each is the right one',
    paragraphs: [
      'A phone never really films a tall video. The sensor always records a wide picture, and when you hold the phone upright it writes a small instruction into the file saying "show this turned a quarter turn". In an MP4 or MOV that instruction is a display matrix in the track header, and every modern browser and phone obeys it. That is why a video can look right on your phone and sideways in an old editor: the editor shows the picture as stored and ignores the instruction.',
      'The flag is also the fastest and safest way to fix a video that plays sideways. Changing it copies every frame as it is, so a ten minute clip is done in seconds and nothing is re-encoded. This page offers that for MP4 and MOV files. It reads the rotation the file already has and adds your turn to it: a phone video that already plays a quarter turn clockwise, turned another quarter turn, is written with a half turn, not with your quarter turn in place of the old one. The engine here is ffmpeg 5.1, which has no direct option for this, so the page writes the older rotate tag, whose direction was measured on this build rather than assumed.',
      'The other way is to turn the pixels. Each frame is decoded, turned or mirrored, and encoded again as H.264, and the result has no flag at all, so it plays the right way up in every player and editor. It costs time, about as long as the video plays on a recent laptop, and a tiny amount of quality, kept below what you can see by encoding at a high quality setting. This is the only way for WebM and MKV files, which have no flag a browser reads, and for any mirror, because a flip is not something the flag can express in this engine.',
      'The preview on the page turns the playing video with a CSS transform built from the same choice as the engine\'s filters, with the flip applied after the turn in both. So if the preview looks right, the file will. The engine is about 10 MB to load the first time, and the video stays on your device the whole time.',
      'Some limits are worth knowing. Turns are in quarter turns only; straightening a tilted horizon by a few degrees is a different job, which needs cropping as well. A lossless turn keeps the first video stream and the sound, and drops subtitle or data tracks. A re-encode keeps only the first sound track. Long or high resolution re-encodes are slow in a browser, because the engine runs on one processor core, and a file of several gigabytes may not fit in a phone\'s memory.',
    ],
  },
};

export default copy;
