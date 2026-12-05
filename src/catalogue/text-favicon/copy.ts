import type { ToolCopy } from '../types';

/** Text Favicon: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Text Favicon: Make a Favicon from a Letter or Emoji | YappyKit',
  seoDescription:
    'Make a favicon from a letter, initials or an emoji on a square, rounded or round tile. Get favicon.ico, an SVG, PNGs, the manifest and tags. No upload.',
  heroTitle: 'Text Favicon',
  heroNote:
    'Type a letter, two or three initials, or an emoji, pick a shape and colours, and download a full favicon set. It is drawn on this device and nothing is uploaded.',
  content: {
    howItWorks: [
      'The icon is built as a small SVG: a square, rounded square or circle in your background colour, with the text centred on it. The preview on the page is that SVG, so what you see is what you get.',
      'When you press Make the favicons, the SVG is painted onto a 1024 pixel canvas and drawn down to 16, 32, 48, 180, 192 and 512 pixels in a background worker. Those become favicon.ico, the PNGs and the icons listed in site.webmanifest. The SVG itself goes in as favicon.svg.',
      'An icon holds up to three characters. An emoji counts as one, even one made of several code points, such as a thumbs up with a skin tone.',
    ],
    steps: [
      'Type a letter, initials or an emoji into Text.',
      'Choose a shape, a background colour, a text colour and a font. Tick Transparent background to drop the shape.',
      'Fill in the site name, colours and the folder the files will live in.',
      'Press Make the favicons and download favicons.zip. Copy the tags into your page head.',
    ],
    tips: [
      'One letter reads best in a browser tab. Two initials still work at 16 pixels; three get small.',
      'Strong contrast matters more than colour choice. Check the 16 pixel preview with this site in both light and dark mode.',
      'A rounded square or circle looks deliberate in a tab bar. A plain square edge to edge can blend into a busy bar.',
      'Bold text survives being shrunk. Thin strokes disappear first.',
    ],
    faqs: [
      {
        q: 'Which fonts can I use?',
        a: 'Four system font families: sans serif, serif, monospace and rounded. An SVG used as an icon cannot load a web font, so the icon uses the fonts on the device that draws it. The PNG and ICO files are drawn here once and look the same everywhere.',
      },
      {
        q: 'Why does the emoji look different on another computer?',
        a: 'Each system draws emoji with its own font, so the same emoji looks different on Apple, Windows and Android. The PNG and ICO files keep the version your device drew. Only favicon.svg is redrawn by each visitor’s device.',
      },
      {
        q: 'Is anything uploaded?',
        a: 'No. The SVG is built and painted in this tab, and the ZIP is written here too.',
      },
      {
        q: 'Can I use more than three letters?',
        a: 'No. Past three characters the text is too small to read at tab size, so only the first three are used, and the page says so.',
      },
    ],
  },
  article: {
    heading: 'A clean favicon for a site that has no logo yet',
    paragraphs: [
      'Plenty of sites launch before anyone designs a logo, and the browser shows a blank page icon in the tab until someone does. A letter on a coloured tile fixes that in a minute. Say the site is called Field Notes. Type F, choose Rounded, set the background to a dark green such as #1f4d3a and the text to white, and leave the font as Sans serif and Bold ticked.',
      'The preview shows the icon at 128 pixels and at 48, 32 and 16 beside it. The 16 pixel version is the one that matters most, since that is the size in a browser tab on most screens. If the letter looks thin there, keep Bold on. If it looks cramped, switch from two initials to one.',
      'Fill in Field Notes as the site name and Notes as the short name, which is what an Android home screen shows under the icon. Press Make the favicons. The page says favicons.zip is ready with eight files: favicon.ico, favicon.svg, five PNGs and site.webmanifest. A tab bar and a home-screen tile show the result, and the tags to paste into your page head are below them.',
      'Emoji make quick, friendly icons for side projects. Type a single emoji, tick Transparent background, and the icon is just the emoji. Bear in mind that each system draws emoji in its own style. The PNGs and the ICO keep the look your device drew. The SVG version is redrawn by each visitor’s device, so it will match their system instead.',
      'The tool has limits. It uses system fonts only, so the exact letter shapes in favicon.svg depend on the visitor’s device; the PNG and ICO files do not change. It holds up to three characters. It draws flat colour only, with no gradients, borders or shadows. For an icon made from an existing logo or picture, use the Favicon Generator instead.',
    ],
  },
};

export default copy;
