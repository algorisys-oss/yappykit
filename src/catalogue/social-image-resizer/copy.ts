import type { ToolCopy } from '../types';

/** Social Image Resizer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Social Image Resizer: One Photo, Every Platform Size | YappyKit',
  seoDescription:
    'Resize one photo to Instagram, LinkedIn, X, YouTube and link preview sizes at once. Crop around a focus point or fit it on a blur, then download a ZIP.',
  heroTitle: 'Social Image Resizer',
  heroNote:
    'Pick one photo and the platforms you post to. Each size is cropped around the part you mark, or fitted whole on a blurred copy, and they come as one ZIP.',
  content: {
    howItWorks: [
      'Every platform wants a different shape, from a 4 to 1 LinkedIn banner to a 9 to 16 story. One photo cannot fill them all without cropping, so the question is what to keep.',
      'You mark the part that matters, such as a face, with a click. Each size is then cut from the photo centred on that point, as far as the photo\'s edges allow. If nothing may be cut, choose to fit the whole photo on a blurred copy of itself or on a colour instead.',
      'Each picture is drawn at full size in a background worker on your device and saved as a JPEG, kept under the platform\'s file limit where it states one. The pictures come as one ZIP. Nothing is uploaded.',
    ],
    steps: [
      'Choose a photo, or paste one with Ctrl+V.',
      'Tick the sizes you need.',
      'Choose Crop to fill and click the part that must stay, or fit the whole photo.',
      'Check the small previews, press Make the images and download the ZIP.',
    ],
    tips: [
      'Start from the largest photo you have. A YouTube banner is 2560 pixels wide, and a smaller photo is enlarged and looks soft.',
      'For a group photo, click between the faces rather than on one of them.',
      'The blurred-copy fit suits product shots and screenshots, where cutting off an edge would lose something.',
      'To add a headline as well, use the Social Image Maker, which lays out text for each platform.',
    ],
    faqs: [
      {
        q: 'Which sizes can it make?',
        a: 'Open Graph 1200 × 630, Instagram 1080 × 1080, 1080 × 1350 and 1080 × 1920, LinkedIn 1584 × 396 and 1200 × 627, X 1500 × 500 and 1600 × 900, and YouTube 2560 × 1440 and 1280 × 720.',
      },
      {
        q: 'How does it decide what to crop?',
        a: 'Each size takes the largest area of the photo with that shape, centred on the point you clicked. Near an edge the area slides inward, so it never runs off the photo.',
      },
      {
        q: 'Why JPEG and not PNG?',
        a: 'For photos a JPEG is several times smaller and looks the same once the platform compresses it again. Where a platform states a file limit, such as 2 MB for a YouTube thumbnail, the JPEG is made to fit under it.',
      },
      {
        q: 'Is my photo uploaded?',
        a: 'No. The photo is decoded and every size is drawn on your device. The ZIP is built in this tab too.',
      },
    ],
  },
  article: {
    heading: 'One conference photo, cut for six places at once',
    paragraphs: [
      'After a conference talk, a speaker has one good photo: herself on stage, 6000 × 4000 pixels, standing a little left of centre with the slide behind her. She wants it on her LinkedIn banner, as an X header, as an Instagram post and story, and as the link preview for her write-up. Cropping it five times in a photo editor means five sets of numbers to look up and five chances to cut off her head.',
      'Pick the photo and tick the sizes. By default the crop is centred, and in the small previews the thin banners slice straight through the middle of the photo, which is her chest, not her face. Click her face on the photo. Every crop now centres on that point, as far as the photo\'s edges allow. In the 1584 × 396 LinkedIn banner, her face sits in the middle of the strip; in the 1080 × 1920 story, the crop is a tall slice with her in it.',
      'Look at each small preview. They are drawn from the same layout as the files, so what they show is what you get. The LinkedIn banner may still feel tight, because a 4 to 1 strip from a 3 to 2 photo keeps only about a third of its height. If that crop loses too much, untick it and make that size separately with the Social Image Maker, where you can drag the photo freely and add a line of text.',
      'Press Make the images. Each size is drawn in full in a background worker, saved as a JPEG under the platform\'s stated file limit where there is one, and packed into a single ZIP named after the photo. Each file inside is named with its platform and size, such as stage-linkedin-banner-1584x396.jpg.',
      'Limits. One focus point serves every size; if two sizes need different crops, make them separately. A photo smaller than a size is enlarged, and the page warns when that happens. Pictures over 8000 pixels on a side are refused, because phone browsers run out of memory on them. Platforms change their sizes from time to time; these were checked in December 2026.',
    ],
  },
};

export default copy;
