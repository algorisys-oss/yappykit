import type { ToolCopy } from '../types';

/** YouTube Thumbnail Image: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'YouTube Thumbnail Maker: 1280 x 720 Under 2 MB | YappyKit',
  seoDescription:
    'Make a YouTube thumbnail at 1280 × 720 pixels with big text that sizes itself to fit. Use a frame from your video and download a JPEG kept under 2 MB.',
  heroTitle: 'YouTube Thumbnail Maker',
  heroNote:
    'A 1280 × 720 thumbnail with bold text sized to fit, on a colour or a frame from your video. The JPEG is kept under YouTube\'s 2 MB limit.',
  content: {
    howItWorks: [
      'YouTube asks for custom thumbnails of 1280 × 720 pixels, a 16 to 9 shape, under 2 MB. That is the size this page makes.',
      'The title is set as large as fits and wraps onto more lines before it shrinks, so short words come out huge. The video length is shown over the lower right corner; the preview shades roughly where, so you can keep text clear of it.',
      'The JPEG button lowers the quality only as far as it needs to so the file fits under 2 MB. The preview and the download come from the same layout, drawn on your device. Nothing is uploaded.',
    ],
    steps: [
      'Choose Photo and pick a still from your video, or start from a colour.',
      'Type three to five words as the title.',
      'Raise "Darken the photo" until the text stands out, and place it away from the lower right corner.',
      'Download the JPEG and add it in YouTube Studio under Thumbnail.',
    ],
    tips: [
      'Thumbnails are seen small, often under 200 pixels wide. Fewer, bigger words win.',
      'Do not repeat the video title word for word. Say what the title does not.',
      'A face showing a clear feeling draws the eye. Drag the photo so the face is on the side away from the text.',
      'Keep the text away from the lower right corner, where YouTube shows the video length.',
    ],
    faqs: [
      {
        q: 'What size is a YouTube thumbnail?',
        a: '1280 × 720 pixels, with a width of at least 640 pixels, as JPG, PNG or GIF. YouTube asks for files under 2 MB. This page makes exactly 1280 × 720.',
      },
      {
        q: 'My thumbnail is over 2 MB. What do I do?',
        a: 'Press Download JPEG. It tries high quality first and lowers it only until the file is under 2 MB. A PNG of a photo can be over 2 MB, so the JPEG is the safer choice.',
      },
      {
        q: 'Why can I not upload a custom thumbnail?',
        a: 'YouTube allows custom thumbnails only on channels that have verified a phone number in YouTube Studio. That is a setting on YouTube, not a problem with the picture.',
      },
      {
        q: 'Is my picture uploaded anywhere?',
        a: 'No. The thumbnail is drawn in this browser tab and saved to your device. It reaches YouTube only when you upload it there.',
      },
    ],
  },
  article: {
    heading: 'A thumbnail that is readable at 168 pixels wide',
    paragraphs: [
      'Most people decide whether to click a video from a thumbnail they see very small. In a list of suggested videos on a computer, a thumbnail is often about 168 pixels wide, around an eighth of its real width. Text that looks bold at 1280 × 720 can become a grey smudge at that size. The way to check is to design for the small size from the start.',
      'Take a video called "I tried a standing desk for 30 days". The thumbnail does not need the whole title, since the title is printed right next to it. It needs the hook: "30 days later". Type that as the title. Three words leave room for the text to be very large, and the fitting sets them as big as the frame allows. Leave the subtitle empty; a second line of small text will not survive the small size anyway.',
      'For the background, pick a frame from the video, ideally one with your face. Choose Photo, then drag it so the face sits on the right and the left is calmer. Set the text to Left and Middle. Raise "Darken the photo" to about 35 percent so white text reads clearly on any part of the frame. Look at the shaded lower right corner in the preview: that is roughly where YouTube prints the video length, so keep words out of it.',
      'Download the JPEG. It is made at the highest quality that still fits under YouTube\'s 2 MB limit, and the page says if it could not get there. Upload it in YouTube Studio under the video\'s details. Then look at the video page on your phone and in the suggestions list on a computer. If the three words are not readable there, shorten them.',
      'The limits. The 2 MB figure is the limit YouTube states as of 2026, and the position of the video length stamp is approximate and may change. The text is one block in one style; there is no outline effect, arrow or sticker. Fonts are the ones your device already has. Custom thumbnails need a verified YouTube account, which this page cannot help with.',
    ],
  },
};

export default copy;
