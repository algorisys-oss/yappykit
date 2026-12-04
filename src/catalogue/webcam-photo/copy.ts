import type { ToolCopy } from '../types';

/** Webcam Photo: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Webcam Photo: Take a Picture with Your Camera Online | YappyKit',
  seoDescription:
    'Take a photo with your webcam or phone camera in the browser, with a 3, 5 or 10 second countdown, a mirror switch and a camera switch. Save as JPEG or PNG. No upload.',
  heroTitle: 'Webcam Photo',
  heroNote:
    'Start your camera, set a countdown if you want one, and take a photo to download as a JPEG or PNG. The camera picture stays in this page and is never sent anywhere.',
  content: {
    howItWorks: [
      'When you press Start the camera, the browser asks for permission and then gives this page a live video stream. The stream is shown in a video element on the page and is not recorded or sent anywhere.',
      'When you take a photo, the current frame is copied onto a canvas at the camera’s full resolution and saved as a JPEG or PNG in this tab. With the mirror switched on, the frame is flipped left to right, so the photo matches what you saw.',
      'Stop the camera, or leaving the page, stops every track of the stream, and the camera light goes off. Browsers only allow cameras on secure (https) pages and only after you allow it, and the page tells you which of those is missing when the camera does not start.',
    ],
    steps: [
      'Press Start the camera and allow camera access when the browser asks.',
      'Choose a countdown of 3, 5 or 10 seconds, or None, and whether to mirror the picture.',
      'Press Take a photo, and hold still until the countdown reaches zero.',
      'Check the photo and press Download. Press Stop the camera when you are done.',
    ],
    tips: [
      'The 10 second countdown gives you time to step back for a full-length or group photo.',
      'On a phone or a laptop with two cameras, press Switch camera to change between the front and the back camera.',
      'Turn the mirror off when you photograph text, such as a document held up to the camera, so it reads the right way round.',
      'Face a window or a lamp. A light behind you makes your face dark, and a webcam has little room to correct it.',
    ],
    faqs: [
      {
        q: 'Is my camera picture uploaded or recorded?',
        a: 'No. The video stream goes from your camera to a video element on this page and nowhere else. A photo is made only when you take one, in this tab, and it is saved only when you download it.',
      },
      {
        q: 'Why does the camera not start?',
        a: 'The page shows the reason. The most common ones are that camera permission was refused, that another app such as a video call is using the camera, or that the page is not open over https. Allow the camera in your browser’s site settings, or close the other app, and press Start the camera again.',
      },
      {
        q: 'Is the photo mirrored?',
        a: 'Only if the mirror is on. The mirror is on by default, because people expect to see themselves as in a mirror, and the saved photo matches the preview. Turn it off for a photo of text or a sign.',
      },
      {
        q: 'What resolution are the photos?',
        a: 'The camera’s own video resolution, which the page asks to be up to 1920 by 1080. Many laptop webcams give 1280 by 720. The size of each photo is shown after you take it.',
      },
      {
        q: 'Does the camera stay on after I leave?',
        a: 'No. Leaving the page or pressing Stop the camera stops the stream, and the camera light turns off.',
      },
    ],
  },
  article: {
    heading: 'A quick profile photo without installing anything',
    paragraphs: [
      'Say a form asks for a profile photo and you are at a laptop with a webcam. Press Start the camera and allow access when the browser asks. The picture appears mirrored, like a mirror, which is what most people find natural when they line themselves up. The saved photo will be mirrored the same way, so what you see is what you get.',
      'Set the countdown to 3 seconds and press Take a photo. A large number counts down over the picture. When it reaches zero, the frame is captured at the camera’s full resolution, often 1280 by 720 on a laptop and 1920 by 1080 on a better webcam. The page shows the size and the file size, for example 1280 × 720 px, 148.2 KB as a JPEG.',
      'If the photo is for a document, such as an ID held up to the camera, switch the mirror off first. Otherwise the text on it comes out backwards. If your laptop or phone has two cameras, Switch camera moves to the next one; on a phone that is the back camera, which is sharper. Choose PNG when the photo will be edited afterwards, because it is saved without JPEG compression.',
      'When the camera does not start, the page says why instead of showing a black box. Permission refused means the browser or an earlier click blocked the camera for this site; allow it in the site settings. Camera in use means another app, often a video call, holds it. No camera found means the device has none connected. Cameras also need a secure https page, which this site is.',
      'The tool has limits. It takes still photos only; it does not record video. The quality is that of the camera’s video stream, which on most webcams is lower than a phone’s photo mode. It has no filters or editing; use the crop or resize tools for that. Press Stop the camera when you are done, or leave the page, and the stream stops.',
    ],
  },
};

export default copy;
