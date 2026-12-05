import type { ToolCopy } from '../types';

/** OG Image Maker: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'OG Image Maker: 1200 x 630 Link Preview Images | YappyKit',
  seoDescription:
    'Make an Open Graph image for link previews at exactly 1200 by 630 pixels. Type a title, pick a background or photo, and download a PNG or JPEG. No upload.',
  heroTitle: 'OG Image Maker',
  heroNote:
    'Type a title, choose a background, and download the 1200 × 630 picture that appears when someone shares your link. The text sizes itself to fit.',
  content: {
    howItWorks: [
      'An Open Graph image is the picture a site names in its og:image tag. Facebook, LinkedIn, Slack, Discord, WhatsApp and many other apps show it when someone pastes your link. X shows it too when the page asks for a large card.',
      'This page draws the picture at 1200 × 630 pixels, the size Facebook recommends and the others accept. The title is set as large as it can be while still fitting inside a margin, and it wraps onto more lines before it shrinks.',
      'The preview and the download are painted from the same layout, so what you see is what you get. The full-size file is drawn in a background worker on your device. Nothing is uploaded.',
    ],
    steps: [
      'Type the title, and a subtitle if you want one.',
      'Pick a look, or set your own colour, gradient or background photo.',
      'Add a logo if you have one, and choose where the text sits.',
      'Press Download PNG, or Download JPEG for a smaller file.',
    ],
    tips: [
      'Keep the title short. A preview is often shown a few hundred pixels wide, and six words read better than sixteen.',
      'The dashed square in the preview is what is left if an app crops the picture to a square. Keep the key words inside it.',
      'Use the page title or the article headline as the image title, so the picture and the link text agree.',
      'After you change the image on your site, use Facebook\'s Sharing Debugger or LinkedIn\'s Post Inspector to make them fetch it again. Both keep old previews for a while.',
    ],
    faqs: [
      {
        q: 'What size should an Open Graph image be?',
        a: '1200 × 630 pixels, a ratio of 1.91 to 1. It is the size Facebook recommends, and LinkedIn, X, Slack and Discord all show it well. This page makes exactly that size.',
      },
      {
        q: 'How do I add the image to my page?',
        a: 'Put the file on your site and add a tag to the page\'s head: <meta property="og:image" content="https://example.com/og/launch.png">. Use the full address with https, not a relative path. Adding og:image:width as 1200 and og:image:height as 630 helps some apps show it on the first share.',
      },
      {
        q: 'PNG or JPEG?',
        a: 'PNG keeps flat colours and text perfectly sharp and is a good choice for a coloured background. With a photo behind the text, JPEG is usually several times smaller at the same look. Both work for link previews.',
      },
      {
        q: 'Why does my old preview still show?',
        a: 'Apps cache the preview the first time a link is shared. Facebook\'s Sharing Debugger and LinkedIn\'s Post Inspector let you ask for a fresh copy. Others refresh on their own after some hours or days.',
      },
      {
        q: 'Is my picture uploaded?',
        a: 'No. Your text, photo and logo stay in this browser tab. The image is drawn on your device and saved straight to your downloads.',
      },
    ],
  },
  article: {
    heading: 'Making the preview image for a blog post launch, from title to meta tag',
    paragraphs: [
      'Say you have written a post called "We cut our build time from 9 minutes to 90 seconds" and you want it to look good when people share it. Without an og:image tag, most apps show a plain link or pick a random picture from the page. With one, every share carries a picture you chose. The picture does the work of a headline in a busy feed, so it is worth five minutes.',
      'Start with the words. The full title is twelve words, which wraps onto three or four lines and forces small text. A shorter version reads better at preview size: "Build time: 9 min to 90 s", with the full title as the subtitle. Type both and watch the preview. The title takes the largest size that fits the 1200 × 630 frame inside its margin. The subtitle is a little under half that size, so the two always look related.',
      'Next, the background. A dark preset with white text is the safe choice, because most feeds are white or light grey and a dark card stands out on them. If you have a screenshot or a photo, choose Photo, then drag it in the preview to pick which part shows. Raise "Darken the photo" until the white title is easy to read over the busiest part. Add your logo if you have a PNG with a clear background. It sits above the title and is sized to the space.',
      'Download the PNG, put it on your site as /og/build-time.png and add the meta tag to the post\'s head with the full https address. Then paste the post\'s address into Facebook\'s Sharing Debugger to check the result, since the first share is the one everybody sees. If you used a photo and the PNG is large, the JPEG button gives a much smaller file that looks the same in a feed.',
      'This tool has limits. It draws one block of text with one logo; it is not a layout editor, so there is no free placement of several elements. It uses fonts every device already has, so the letters on a Mac differ slightly from those on Windows, and you cannot load your own brand font. Each app also decides how to show the preview. Some crop it to a square or add rounded corners, so keep the important words in the middle.',
    ],
  },
};

export default copy;
