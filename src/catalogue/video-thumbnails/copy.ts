import type { ToolCopy } from '../types';

/** Video Thumbnails: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Video Thumbnails: Contact Sheet and Frames as PNG | YappyKit',
  seoDescription:
    'Make a contact sheet of 9, 16 or 25 frames spread across a video, plus every frame as a full-size PNG in a ZIP. Runs in your browser; nothing is uploaded.',
  heroTitle: 'Video Thumbnails',
  heroNote:
    'Get a grid of frames from across a video as one picture, and the same frames at full size in a ZIP. Pick 9, 16 or 25 frames. The video is not uploaded.',
  content: {
    howItWorks: [
      'The video\'s running time is split into equal parts, and one frame is taken from the middle of each part. So the first frame is not the black opening and the last is not the fade out.',
      'The engine jumps to each moment instead of playing the whole video, so even a long film is done in seconds.',
      'You get two downloads: a contact sheet with the frames in a grid on white, and a ZIP of every frame at full size as PNG, each named by its time in the video.',
    ],
    steps: [
      'Choose a video file.',
      'Pick 9, 16 or 25 frames.',
      'Press Make contact sheet.',
      'Download the contact sheet, the ZIP of frames, or both.',
    ],
    tips: [
      'A contact sheet is a quick way to show what a long video contains without anyone having to play it.',
      'The frame names hold their time, such as clip-01m05.235s.png, so you can find the moment again in an editor.',
      'For one exact frame at a moment you choose, Save a frame from a video steps through the video a frame at a time.',
      'The sheet is about 1,600 pixels wide for a wide video, which fits a laptop screen and a document page.',
    ],
    faqs: [
      {
        q: 'Which frames are chosen?',
        a: 'The video is split into as many equal parts as frames you asked for, and the frame in the middle of each part is taken. For a 90 second video and 9 frames, that is at 5, 15, 25 and so on up to 85 seconds.',
      },
      {
        q: 'Why PNG and not JPEG?',
        a: 'PNG keeps each frame exactly as decoded. It is also the format this browser build of ffmpeg writes reliably for both the sheet and the frames in one run.',
      },
      {
        q: 'Is my video uploaded?',
        a: 'No. ffmpeg runs as WebAssembly in your browser tab, and the frames and the ZIP are made there.',
      },
      {
        q: 'How long does it take?',
        a: 'Usually seconds. Each frame is reached by jumping to the nearest keyframe and decoding a short way from there, so the length of the video matters little.',
      },
    ],
  },
  article: {
    heading: 'Choosing frames for a contact sheet without playing the whole video',
    paragraphs: [
      'A contact sheet is a grid of small frames taken across a video, the way photographers used to print a whole roll of film on one page. It answers "what is in this?" at a glance: you can see whether a recording has the talk you want, where the scene changes, or which of ten similar clips is the right one, without playing any of them.',
      'The frames are spread evenly. For 9 frames the running time is split into 9 equal parts and the middle of each part is used, so for a 90 second video the frames come from 5, 15, 25 and so on up to 85 seconds. Taking the middles, rather than starting at zero, avoids the black first frame that most videos open on and the fade at the end. Each frame is also saved separately at full size, named by the moment it came from, such as talk-01m05.235s.png, so you can find it again in an editor.',
      'Speed comes from how the frames are reached. A video is compressed in groups of frames that depend on one keyframe, so getting to the middle normally means decoding everything before it. Here each frame has its own seek: the engine jumps to the keyframe just before the moment and decodes only from there. Twenty-five frames of a one minute 1080p video, a 117 MB file, took about five seconds when measured with this site\'s engine. A long film takes little longer than a short clip.',
      'The work runs in ffmpeg compiled to WebAssembly inside your browser tab. The sheet and the frames are PNG, and the frames are put into a ZIP by a background worker, without compression, because PNG is already compressed. Nothing is uploaded.',
      'There are limits. Frames are evenly spaced, not chosen by scene changes, so a short important moment can fall between them. The grid is square, 3 by 3, 4 by 4 or 5 by 5, and has no timestamps printed on it; the times are in the frame file names instead. The engine needs to know the video\'s duration, which a few damaged or live-recorded files do not record. Very large videos may not fit in a phone browser\'s memory.',
    ],
  },
};

export default copy;
