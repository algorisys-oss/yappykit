import type { ToolCopy } from '../types';

/** Audio Waveform: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Audio Waveform Viewer: See and Save a Waveform as PNG | YappyKit',
  seoDescription:
    'Draw the waveform of any audio file, zoom in to single words or beats, and save the picture as a PNG. The file is read in your browser and is not uploaded.',
  heroTitle: 'Audio Waveform',
  heroNote:
    'Open an audio file to see its waveform, one lane per channel. Zoom in to find a click or a word, then save the view as a PNG.',
  content: {
    howItWorks: [
      'The browser decodes the file, and a background worker reduces each channel to the lowest and highest sample in every block of 256. That happens once, however long the file is.',
      'Each column of pixels then shows the range of samples under it. Zoomed out, a column covers many blocks; zoomed far in, it reads the samples directly, so you can see single cycles of a wave.',
      'The picture is drawn in the colours of the page theme. The PNG you save is exactly the view on screen.',
    ],
    steps: [
      'Choose an audio file.',
      'Press Zoom in, or hold Ctrl or Cmd and use the mouse wheel, to look closer.',
      'Drag the Position slider to move along the file while zoomed in.',
      'Press Download PNG to save the picture.',
    ],
    tips: [
      'Switch the site to dark mode before saving if the picture is going on a dark slide.',
      'A flat top on the waveform that runs into the edge of its lane is clipping.',
      'Speech looks like separate bursts with gaps between words; music looks like a continuous band.',
      'Press Whole file to jump back to the full view in one step.',
    ],
    faqs: [
      {
        q: 'Why does the waveform look like a solid block?',
        a: 'At full view, each pixel covers thousands of samples, so you see the outline of the loudest parts. Loud, heavily compressed music fills its lane almost completely. Zoom in and the separate beats and words appear.',
      },
      {
        q: 'Can I see each channel separately?',
        a: 'Yes. A stereo file is drawn as two lanes, left on top and right below. A mono file has one lane.',
      },
      {
        q: 'How far can I zoom in?',
        a: 'Until about eight samples cross the whole width. At that point each sample is a wide step, and you are looking at the raw numbers in the file.',
      },
      {
        q: 'Is the file uploaded?',
        a: 'No. It is decoded and drawn inside this browser tab.',
      },
    ],
  },
  article: {
    heading: 'Finding a click in a voice recording',
    paragraphs: [
      'Suppose a 3 minute voice memo has a sharp click somewhere in the middle, and your editor shows a waveform too small to find it. Open the file here. At full view the memo is a row of bursts, one for each phrase, with thin gaps between them. A click is very short, so at this size it often shows as a single thin spike that rises higher than the speech around it.',
      'Once you spot the spike, press Zoom in a few times. Each press halves the time on screen, so after four presses you are looking at about 11 seconds instead of 3 minutes. Move the Position slider until the spike is in the middle, then zoom in again. The time labels along the bottom and the Showing line above the picture tell you where it is, for example 1:42.3, which you can type into your editor.',
      'Zoomed in to a few milliseconds, you can tell what kind of fault it is. A click from a bad edit is a sudden jump from one level to another. A pop from a plosive is a slow, wide swing below the centre line. Digital clipping is a run of samples stuck flat at the top or bottom of the lane. Each has a different fix, so seeing the shape saves guessing.',
      'The PNG download is the view on screen at your screen\'s pixel density, in the current light or dark theme. That makes it useful for a bug report, a podcast cover, or a slide that shows where the problem was. Zoom and position are part of the picture, so frame the part you want before you save.',
      'There are limits. The whole file is decoded into memory, so a very long file, such as several hours of stereo audio, may not fit in a browser tab. The vertical scale is linear, so very quiet passages look almost flat even when they are audible. And the picture shows the decoded samples, so an MP3 shows what the decoder produced, which can differ slightly from the original recording.',
    ],
  },
};

export default copy;
