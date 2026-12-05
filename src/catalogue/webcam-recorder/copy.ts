import type { ToolCopy } from '../types';

/** Webcam Recorder: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Webcam Recorder: Record Video from Your Camera Online | YappyKit',
  seoDescription:
    'Record video from your webcam with sound in the browser. Choose the camera, the microphone and 720p or 1080p, and save as WebM or MP4. Nothing is uploaded.',
  heroTitle: 'Webcam Recorder',
  heroNote:
    'Start the camera, check the picture, and record a video with sound to save as WebM or MP4. The video stays in this tab and is never uploaded.',
  content: {
    howItWorks: [
      'Start the camera opens the camera and the microphone after you allow them, and shows a preview. The page reads back the resolution the camera actually sends, because many cameras give less than they are asked for.',
      'Start recording passes the same stream to the browser’s built-in recorder, which compresses it as it goes. The video is held in this tab’s memory until you save it.',
      'The browser decides which formats it can write: WebM in Chrome, Edge and Firefox, MP4 in Safari and recent Chrome. Stop the camera, or leaving the page, turns the camera and the microphone off.',
    ],
    steps: [
      'Choose 720p or 1080p, and press Start the camera. Allow the camera and the microphone.',
      'Pick another camera or microphone from the lists if the wrong one started.',
      'Press Start recording, and Stop when you are done. Pause and Resume leave out a stretch.',
      'Watch the recording on the page, then press Save.',
    ],
    tips: [
      'Read the line under the preview. If you asked for 1080p and the camera sends 1280 × 720, the video will be 720p whatever you choose.',
      'Face a window or a lamp. A webcam in a dim room drops its frame rate, and the video looks jerky.',
      'Choose 720p for a message you will send. It makes a file about half the size of 1080p and looks the same on a phone.',
    ],
    faqs: [
      {
        q: 'Is my video uploaded?',
        a: 'No. The camera stream goes to the browser’s recorder in this tab, and the file is made when you press Save. No part of it is sent to a server.',
      },
      {
        q: 'Why is my video not 1080p?',
        a: 'The camera sends the closest size it can. Many laptop webcams top out at 1280 × 720, so asking for 1080p still gives 720p. The page shows the size the camera actually sends under the preview.',
      },
      {
        q: 'WebM or MP4?',
        a: 'WebM is what Chrome, Edge and Firefox record best, and it plays in every current browser. MP4 opens in more editors and on older devices. The choice only appears when your browser can record both.',
      },
      {
        q: 'Why does the camera not start?',
        a: 'The page says why. Usually the camera was refused for this site, another app such as a video call holds it, or no camera is connected. Fix that and press Start the camera again.',
      },
    ],
  },
  article: {
    heading: 'Record a short video message from your laptop',
    paragraphs: [
      'Say you need to send a one-minute video introduction for a job application. Choose 1080p and press Start the camera, then allow the camera and the microphone. The preview appears with a line under it that says what the camera really sends, for example 1280 × 720 (720p) on a typical laptop webcam. That line is the truth about your video; the choice above it is only a request.',
      'If the preview shows the wrong camera, such as a document camera instead of the webcam, choose the right one in the Camera list and the preview restarts with it. The same goes for the microphone. The level meter under the preview moves when you speak, so you know the sound is live before you record.',
      'Press Start recording and talk. The clock counts the length and the file size grows beside it. Pause leaves out a stretch, such as a moment to check your notes, and Resume carries on in the same file. Press Stop, and the page shows the length, the size and the format, for example 1:02, 9.4 MB, WebM, with a player so you can watch it before you keep it.',
      'Nothing leaves your device. The video is recorded by the browser in this tab and becomes a file only when you press Save. The camera stays on between takes so you can record again at once, and it turns off when you press Stop the camera or leave the page.',
      'The tool has limits. The video lives in memory until you save it, so closing or reloading the tab loses it, and a long 1080p recording can use a lot of memory on a phone. The quality is the webcam’s, and the browser chooses the bitrate. Some players do not show the length of a WebM made by a browser, although it plays in full. There is no trimming here; use a video trimmer for that.',
    ],
  },
};

export default copy;
