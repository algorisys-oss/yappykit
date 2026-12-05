import type { ToolCopy } from '../types';

/** Video Converter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Video Converter: WebM to MP4, MOV to MP4, MP4 to WebM | YappyKit',
  seoDescription:
    'Convert WebM, MOV and MKV to MP4, or MP4 to WebM, in your browser. Streams are copied without loss when they fit, and re-encoded only when they must.',
  heroTitle: 'Video Converter',
  heroNote:
    'Turn a WebM, MOV or MKV into an MP4, or an MP4 into a WebM. When the new format can hold the video as it is, it is copied in seconds with no loss. The file is not uploaded.',
  content: {
    howItWorks: [
      'A video file is a container holding a picture stream and a sound stream. Changing the container does not always mean encoding again: a MOV of H.264 and AAC becomes an MP4 by copying both streams into the new box.',
      'The page reads which codecs the file has before you start and tells you what will happen: a copy that is lossless and takes seconds, or a re-encode that takes about as long as the video plays.',
      'MP4 output uses H.264 and AAC, which play everywhere. WebM output uses VP8 and Vorbis, which every browser that plays WebM plays. The work runs in ffmpeg inside this tab.',
    ],
    steps: [
      'Choose a video file.',
      'Pick MP4 or WebM. The page says whether the streams will be copied or re-encoded.',
      'Press Convert and keep the tab open while it works.',
      'Download the result. The note under it says what was copied and what was re-encoded.',
    ],
    tips: [
      'An iPhone MOV in H.264 converts to MP4 in seconds, because nothing has to be encoded. An HEVC one is copied too, and tagged so Apple players accept it.',
      'A screen recording from Chrome is usually WebM with VP9 or VP8. Converting it to MP4 for a slide deck or a chat app re-encodes the picture to H.264.',
      'If the page says the file is already the format you picked, it plays as it is and there is nothing to convert.',
      'To make the file smaller as well, use the video compressor after converting, which aims for a size you pick.',
    ],
    faqs: [
      {
        q: 'Does converting lose quality?',
        a: 'Not when the streams are copied, which the page tells you before you start. When the picture has to be re-encoded, it is encoded at a quality setting chosen to look the same as the source, so the loss is not visible in normal viewing.',
      },
      {
        q: 'Why is WebM output VP8 and not VP9?',
        a: 'The VP9 encoder in this browser build of ffmpeg crashes, so it is not offered. VP8 encodes about as fast as H.264 here and plays in every browser that plays WebM. VP9 files you already have are copied into WebM untouched.',
      },
      {
        q: 'Why is the sound in a WebM Vorbis rather than Opus?',
        a: 'This build\'s Opus encoder fails on stereo sound, so Vorbis is used instead. It is the WebM format\'s other sound codec and plays in the same browsers. Opus sound that is already in a file is copied as it is.',
      },
      {
        q: 'Is my video uploaded?',
        a: 'No. The conversion runs in ffmpeg compiled to WebAssembly in this tab. The file is read from your device and the result is saved back to it.',
      },
      {
        q: 'How long does a re-encode take?',
        a: 'It depends on the device and the size of the frames. As a rough guide, a 720p clip takes about as long as it plays on a recent laptop, 1080p longer, and a phone slower again. A copy takes seconds whatever the length.',
      },
    ],
  },
  article: {
    heading: 'Why most conversions to MP4 need no encoding at all',
    paragraphs: [
      'People say "convert" for two different jobs. One is changing the container, the box the video sits in: MOV, MKV, WebM or MP4. The other is changing the codec, the way the pictures and sound inside are compressed. The first is a matter of rewriting a few headers and copying the data across, and takes seconds for an hour of video. The second means decoding every frame and compressing it again, which is slow and always loses a little. Many converters do the second whenever you ask for the first, because it is simpler to write. This one checks first.',
      'Take a video recorded on an iPhone. It is a MOV file, and inside it is usually H.264 video and AAC sound, or HEVC video in newer phones on the high efficiency setting. An MP4 can hold both of those exactly as they are, so converting it copies the streams: the result is the same size, the same quality and ready in a few seconds. The same goes for an MKV from a screen recorder that wrote H.264, or for a WebM with VP9 going into another WebM. The page names the codecs before you press anything and says which path it will take.',
      'Now take a WebM screen recording made in Chrome. Its picture is VP8 or VP9 and its sound is Opus, and MP4 players expect H.264 and AAC. Here the picture has to be re-encoded, and the page says so. It encodes H.264 at a constant quality that looks the same as the source rather than at a fixed bitrate, so simple screen content stays small and busy footage gets the data it needs. Going the other way, MP4 to WebM re-encodes to VP8 with Vorbis sound. Those choices come from testing this browser build of ffmpeg: its VP9 encoder and its stereo Opus encoder both crash, while VP8 and Vorbis are fast and reliable.',
      'All of this runs in ffmpeg compiled to WebAssembly in your browser tab. The file is read from your device, the result is written back to it, and nothing is uploaded. The engine is about 10 MB to download the first time.',
      'There are limits. A browser tab has less memory than a desktop program, so files over a couple of gigabytes may fail on a phone or an older laptop. The engine runs on one processor core, so a long re-encode is much slower than in desktop software. Only the first video stream and the first sound stream are kept: extra audio languages, subtitles and chapters are left out. MP4 output re-encodes VP9 and AV1 rather than copying them, because many players still refuse those codecs in an MP4.',
    ],
  },
};

export default copy;
