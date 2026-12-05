import type { ToolCopy } from '../types';

/** Screen Recorder: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Screen Recorder: Record Your Screen, a Window or a Tab | YappyKit',
  seoDescription:
    'Record your screen, one window or a browser tab, with your microphone and the tab’s sound if you want them. Save as WebM or MP4. Nothing is uploaded.',
  heroTitle: 'Screen Recorder',
  heroNote:
    'Pick a screen, a window or a tab, record it with your voice if you want, and save the video. It is made in this tab and never uploaded.',
  content: {
    howItWorks: [
      'Start recording opens the browser’s own picker, where you choose the whole screen, one window or a browser tab. The page only sees what you pick in that picker.',
      'If you tick the microphone, the page asks for it first. When a tab’s sound and your voice both come in, they are mixed into one sound track with Web Audio, because a video file holds one.',
      'The browser’s built-in recorder compresses the video as it goes, and keeps it in this tab’s memory. The Stop sharing bar the browser shows finishes the recording the same way as the Stop button.',
    ],
    steps: [
      'Tick Record my microphone too if you want to talk over the video.',
      'Press Start recording, choose a screen, window or tab, and press Share.',
      'Do what you want to record. Press Stop here, or Stop sharing in the browser’s bar, to finish.',
      'Watch the recording on the page, then press Save.',
    ],
    tips: [
      'Share one tab rather than the whole screen when you show a website. Your other tabs, notifications and desktop stay out of the video.',
      'To record a tab’s sound in Chrome or Edge, tick Share tab audio in the picker. Without that tick, the video is silent.',
      'Close chat apps or turn on do-not-disturb before you share the whole screen, so a message does not pop up in the recording.',
    ],
    faqs: [
      {
        q: 'Is my screen recording uploaded?',
        a: 'No. The browser records the screen in this tab, and the file is made when you press Save. No part of it is sent to a server.',
      },
      {
        q: 'Can I record my screen on a phone?',
        a: 'Not from a web page. Phone and tablet browsers do not offer screen sharing to websites. Use the screen recorder that is built into iOS or Android instead.',
      },
      {
        q: 'Why is there no sound from the screen?',
        a: 'Only some browsers share sound. Chrome and Edge share a tab’s sound when you tick Share tab audio, and on Windows and ChromeOS the sound of the whole system. Safari and Firefox share no sound from the screen. The page tells you when the share came without sound.',
      },
      {
        q: 'What happens when I press Stop sharing?',
        a: 'The recording finishes as if you had pressed Stop, and the video is ready to watch and save.',
      },
    ],
  },
  article: {
    heading: 'Record a quick walkthrough of a website',
    paragraphs: [
      'Say you want to show a colleague how to fill in a form on a website. Open the form in its own tab. Here, tick Record my microphone too, and press Start recording. Allow the microphone, and the browser’s picker opens. Choose the Tab option, pick the tab with the form, and press Share.',
      'The browser switches to that tab and shows a bar that says the tab is being shared. Fill in the form and explain each step as you go. The level meter on the recorder page shows your microphone is live, and the clock counts the length. When you are done, press Stop sharing in the browser’s bar. That finishes the recording the same way as the Stop button here.',
      'The page shows the length, the size and the format, for example 2:31, 14.8 MB, WebM, with a player so you can watch it. If the tab had sound and you ticked Share tab audio, it is mixed with your voice into one track. If you asked for the tab’s sound but none came, the page says so, so a silent video is not a surprise. Press Save to keep the file.',
      'Nothing leaves your device. The screen, the sound and your voice go to the recorder that is built into the browser, and the file is made in this tab. When the recording ends, the page stops the share and the microphone, and the browser’s sharing bar and microphone indicator go away.',
      'The tool has limits. Phones and tablets cannot record the screen from a web page at all. Safari and Firefox share no sound from the screen, so only your voice can be recorded there. The video lives in memory until you save it, so closing or reloading this tab loses it, and a long recording of a large screen uses a lot of memory. Some players do not show the length of a WebM made by a browser, although it plays in full.',
    ],
  },
};

export default copy;
