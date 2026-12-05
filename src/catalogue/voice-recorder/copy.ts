import type { ToolCopy } from '../types';

/** Voice Recorder: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Voice Recorder: Record Audio from Your Microphone Online | YappyKit',
  seoDescription:
    'Record your voice from the microphone in the browser, with a live level meter and pause. Save as WebM, MP4 or WAV. The recording stays on your device.',
  heroTitle: 'Voice Recorder',
  heroNote:
    'Press Start, speak, and save the recording as your browser’s own format or as a WAV. Nothing is uploaded; the recording stays in this tab until you save it.',
  content: {
    howItWorks: [
      'When you press Start recording, the browser asks for the microphone. The sound goes to the browser’s built-in recorder, which compresses it as it records: WebM with Opus in Chrome, Edge and Firefox, and MP4 with AAC in Safari.',
      'The recording is held in this tab’s memory. A level meter shows the microphone is live, and Pause stops the clock and the file until you press Resume.',
      'For a WAV, the browser decodes the recording to raw samples, and a background worker writes them as 16-bit PCM. Stop, or leaving the page, turns the microphone off.',
    ],
    steps: [
      'Press Start recording and allow the microphone when the browser asks.',
      'Speak, and watch the level meter move. Press Pause for a break and Resume to carry on.',
      'Press Stop, then listen to the recording on the page.',
      'Press Save to keep it in the browser’s format, or Save WAV for an uncompressed file.',
    ],
    tips: [
      'Keep the meter well short of the right end when you speak at your normal volume. A meter pinned at the end means the sound is clipping.',
      'A headset or a microphone close to your mouth picks up much less of the room than a laptop’s built-in microphone.',
      'Choose WAV when the file goes into an audio editor or a tool that does not read WebM. Choose the browser’s format to send it, as it is about a tenth of the size.',
    ],
    faqs: [
      {
        q: 'Is my recording uploaded?',
        a: 'No. The sound goes from your microphone to the browser’s recorder in this tab, and the file is made in this tab when you press Save. No part of it is sent to a server.',
      },
      {
        q: 'Which format do I get?',
        a: 'The browser chooses what it can record. Chrome, Edge and Firefox record WebM with the Opus codec; Safari records MP4 with AAC, saved as .m4a. Save WAV converts either to uncompressed 16-bit PCM.',
      },
      {
        q: 'Why does the microphone not start?',
        a: 'The page says why. Usually the microphone was refused for this site, another app such as a video call holds it, or no microphone is connected. Allow it in your browser’s site settings, or close the other app, and press Start recording again.',
      },
      {
        q: 'What happens if I close the tab?',
        a: 'The recording is lost, because it exists only in this tab’s memory until you save it. Save it before you close the tab or go to another page.',
      },
    ],
  },
  article: {
    heading: 'A voice memo without installing a recorder',
    paragraphs: [
      'Say you want to record a two-minute voice note for a colleague. Press Start recording and allow the microphone when the browser asks. The level meter starts to move as you speak, which tells you the right microphone is live before you have said anything that matters. The clock under the buttons counts the length, and the size of the file grows beside it.',
      'If the phone rings, press Pause. The clock stops and nothing is added to the file until you press Resume, so the recording has no gap and no ringing in it. Press Stop when you are done. The page shows the length and the size, for example 2:04 and 1.0 MB, and a player so you can listen before you keep it.',
      'Save keeps the browser’s own format. In Chrome, Edge and Firefox that is a WebM file with the Opus codec, about 60 KB for every ten seconds of speech, which is small enough to attach to a message. Safari records MP4 with AAC and saves it as an .m4a file. Save WAV decodes the recording and writes it as uncompressed 16-bit PCM, which every audio editor opens. That two-minute note becomes about 11 MB as a stereo WAV at 48 kHz.',
      'Nothing leaves your device. The microphone sound goes to the recorder that is built into the browser, the file is made in this tab, and the WAV is written by a worker in this tab. When you press Stop, or leave the page, the microphone is released and the browser’s microphone indicator goes off.',
      'The tool has limits. The recording lives in memory until you save it, so closing or reloading the tab loses it, and a recording of several hours may use more memory than a phone allows. A WAV cannot be better than the compressed recording it was decoded from. Some players do not show the length of a WebM made by a browser, although it plays in full. There is no editing here; use an audio trimmer to cut it.',
    ],
  },
};

export default copy;
