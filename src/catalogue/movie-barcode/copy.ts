import type { ToolCopy } from '../types';

/** Movie Barcode Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Movie Barcode Generator: A Film's Colours in One Image | YappyKit",
  "seoDescription": "Squeeze a whole video into one striped image, one column per moment, as a wallpaper, banner or poster. Squeezed frames or flat stripes. In your browser.",
  "heroTitle": "Movie barcode generator",
  "heroNote": "Turn a whole video into one image: each thin column is a moment of the film, left to right, so its colours and moods show at a glance. Save it as a wallpaper, banner or poster.",
  "content": {
    "howItWorks": [
      "A movie barcode shows a film's colour story. The video is sampled at even moments from start to finish, each moment is squeezed into one thin column, and the columns are laid side by side. Night scenes become dark bands, a sunset becomes a stretch of orange, and the film's structure shows as one image.",
      "Squeezed frames keeps each column's top-to-bottom detail, such as sky above and ground below, which gives a softer, painterly result. Flat stripes averages each moment to one colour for crisp vertical stripes, the classic barcode look.",
      "Choose a size: a desktop or phone wallpaper, a wide banner or a square. Each pixel across the image is one moment, so a 1920-pixel wallpaper of a two-hour film shows a moment every 3.75 seconds.",
      "The video is decoded on your device by ffmpeg running in WebAssembly. Every frame has to be read, so a feature film takes many minutes; a short clip takes seconds. The video is never uploaded."
    ],
    "steps": [
      "Pick a video.",
      "Choose the size and the style.",
      "Press Make barcode and leave the tab open while it works.",
      "Download the PNG."
    ],
    "tips": [
      "Films with strong colour grading, such as animated films or westerns, make the most striking barcodes.",
      "Try both styles: flat stripes suit wide banners, squeezed frames suit square prints.",
      "A trailer makes a quick test before a full film.",
      "For a print, use the wide banner and print on long paper."
    ],
    "faqs": [
      {
        "q": "What is a movie barcode?",
        "a": "An image made from an entire film, with each thin vertical column representing one moment, in order from left to right. It shows the film's colour palette and how it changes over time."
      },
      {
        "q": "How long does it take?",
        "a": "Every frame of the video is decoded in your browser. A few-minute clip takes seconds to a minute; a two-hour film can take a long time, depending on its resolution and your device."
      },
      {
        "q": "What is the difference between the two styles?",
        "a": "Squeezed frames shrinks each moment to a one-pixel-wide column and keeps its vertical detail. Flat stripes averages each moment to a single colour, for clean stripes."
      },
      {
        "q": "Is the video uploaded?",
        "a": "No. The video is read and processed on your device, and the image is saved there."
      }
    ]
  },
  "article": {
    "heading": "A whole film in one picture",
    "paragraphs": [
      "Movie barcodes became popular online around 2011, when people began compressing entire films into single striped images and sharing them as posters. The idea is simple. A film is a long sequence of frames; take one frame every few seconds, squash each into a narrow vertical strip, and place the strips side by side. The result is a picture of the film's colour over time.",
      "The images are surprisingly revealing. Colour grading is a deliberate choice in film-making: teal and orange action films, the warm yellows of a period drama, the cold blues of a thriller. A barcode makes those choices visible all at once. Act breaks often show as changes of palette, night scenes as dark bands, and recurring locations as repeated colours.",
      "This tool samples as many moments as the image is wide. A 1920-pixel wallpaper gets 1920 moments spread evenly from the first frame to the last. In squeezed frames mode, each moment is scaled down to a single column, which keeps the vertical layout of the shot, so the sky stays at the top and the ground at the bottom. In flat stripes mode, each moment is averaged to one colour, which gives the cleaner graphic look many posters use.",
      "Getting those moments means decoding the whole video. Compressed video stores most frames as changes from earlier ones, so there is no shortcut to a frame in the middle without decoding what comes before it. The work is done by ffmpeg compiled to WebAssembly, in your browser, which is private but not fast for long films. A trailer or short film is a good first try.",
      "The finished image is a PNG at exactly the size chosen. It makes a good desktop or phone wallpaper, a banner for a film club or a review, or a long print. Since the image is made on your device from your own file, nothing about the video is sent anywhere."
    ]
  }
};

export default copy;
