import type { ToolCopy } from '../types';

/** Video Inspector: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Video Inspector: Resolution, Codec, Frame Rate, Bitrate | YappyKit',
  seoDescription:
    'See what is inside a video file: container, duration, resolution, frame rate, video and audio codecs, bitrates, channels and rotation. Nothing is uploaded.',
  heroTitle: 'Video Inspector',
  heroNote:
    'Choose a video to see its resolution, frame rate, codecs, bitrates, sound channels and rotation. The file is read in this tab and is not uploaded.',
  content: {
    howItWorks: [
      'The video is opened by ffmpeg, compiled to WebAssembly and running in this tab. When ffmpeg opens a file it prints a table of the streams inside, and this page reads that table.',
      'Nothing is decoded, so a two-hour film is described as fast as a short clip. The time it takes is mostly loading the engine the first time.',
      'Because the engine reads the file and not the browser\'s player, it also describes files your browser cannot play, such as an HEVC video from an iPhone in Firefox, or an MKV.',
    ],
    steps: [
      'Choose a video file.',
      'Wait a moment while the engine loads and reads the file.',
      'Read the table: container, duration, resolution, frame rate, codecs, bitrates, sound and rotation.',
      'Press Copy details or Download as text to keep the result.',
    ],
    tips: [
      'If the rotation row says 90° clockwise, the video is stored on its side and players turn it. The resolution row shows the stored size; the rotation row says the size it plays at.',
      'A frame rate such as 29.97 fps is normal for video from phones and cameras sold in North America and Japan.',
      'If the video bitrate is missing, the container does not record it. WebM files usually do not; the overall bitrate still tells you the average.',
      'To change what you find here, Video Converter changes the container, Resize Video the resolution, and Rotate & Flip Video the rotation.',
    ],
    faqs: [
      {
        q: 'Is my video uploaded?',
        a: 'No. The engine runs inside this browser tab and reads the file from your device. The page has no server that receives files.',
      },
      {
        q: 'Why does it say MP4 for a file ffmpeg calls mov,mp4,m4a?',
        a: 'ffmpeg names a family of related formats, not the one the file is. MP4, MOV, M4A and 3GP share a structure, so the page uses the file\'s extension to say which member it is.',
      },
      {
        q: 'Why is the resolution 1920 × 1080 when the video looks upright?',
        a: 'Phones store a tall video as a wide picture and add a rotation flag. The resolution row shows how it is stored, and the rotation row says it plays turned, at 1080 × 1920.',
      },
      {
        q: 'Which formats can it read?',
        a: 'Anything this build of ffmpeg 5.1 can open: MP4, MOV, WebM, MKV, AVI, MPEG-TS, FLV, 3GP, animated GIF and more. A file it cannot read gets a plain message instead of an empty table.',
      },
    ],
  },
  article: {
    heading: 'Reading a video\'s stream table, and what each number means for what you do next',
    paragraphs: [
      'Every video file is a container holding one or more streams. The container is the box, such as MP4, MOV, WebM or MKV, and the streams are what is in it: usually one video stream and one audio stream, each compressed with a codec. When a video will not play somewhere, or a site rejects it, the cause is nearly always in one of these few numbers, and a tool that only shows the file name and size cannot tell you which.',
      'Take a clip sent from a phone. The inspector might show QuickTime (MOV), 1920 × 1080, 29.97 fps, H.265 / HEVC (Main), AAC stereo at 44.1 kHz, and a rotation of 90° clockwise. That one table answers several questions. HEVC is why the file plays on the phone and on a Mac but not in Firefox on Windows. The rotation is why it is stored wide but shows tall. And AAC stereo means the sound needs no work for an MP4. Turning it into something any browser plays is then a matter of re-encoding the picture to H.264, while the sound can be copied as it is.',
      'The bitrate rows tell you how much data each second of video uses. Divide the file size by the duration and you get the overall figure; the video row is most of it. A 1080p clip from a phone is often 10,000 to 20,000 kb/s, which is why five minutes of it is half a gigabyte. A video at 2,000 kb/s at the same resolution has been compressed much harder, and a further compression will cost visible quality. The frame rate row matters for edits: 25 and 50 fps come from Europe and much of Asia, 29.97 and 59.94 from North America and Japan, and 24 or 23.98 from film.',
      'This page reads the table that ffmpeg prints when it opens a file. No frame is decoded, so the result comes back as quickly for a feature film as for a short clip. The engine is the same one the other video tools here use, compiled to WebAssembly, so the first visit downloads it once, about 10 MB, and the file itself never leaves your device.',
      'The page has limits. It reports the first video stream and the first audio stream in detail, and only counts extra audio tracks; subtitle tracks and chapters are not listed. Bitrates appear only when the container or the stream records them, which WebM often does not. HDR metadata such as colour primaries and mastering display data is not shown. And the numbers are what the file declares: a damaged file can claim a duration it does not have, and only playing it to the end proves otherwise.',
    ],
  },
};

export default copy;
