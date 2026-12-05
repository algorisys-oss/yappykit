import type { ToolCopy } from '../types';

/** Favicon Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Favicon Generator: ICO, PNGs, Manifest and Tags | YappyKit',
  seoDescription:
    'Make a full favicon set from one PNG, JPEG or SVG: favicon.ico, apple-touch-icon, Android PNGs, site.webmanifest and the link tags. No upload.',
  heroTitle: 'Favicon Generator',
  heroNote:
    'Choose one picture and get every favicon file a site needs, the manifest and the tags to paste, in one ZIP. The picture is drawn on this device and never uploaded.',
  content: {
    howItWorks: [
      'The picture is made square first: padded with transparent space or cropped to its centre, as you choose. It is then drawn at 16, 32, 48, 180, 192 and 512 pixels. A large picture is halved in steps on the way down, because shrinking it to 16 pixels in one step leaves it speckled.',
      'The 16, 32 and 48 pixel drawings go into favicon.ico, written byte by byte with each size stored as a PNG. The 16 and 32 pixel sizes also come as separate PNGs, 180 becomes apple-touch-icon.png, and 192 and 512 become the icons that site.webmanifest lists.',
      'An SVG is read as text as well as drawn. It goes into the ZIP unchanged as favicon.svg, and the tags list it, so browsers that read SVG icons get a sharp icon at any size.',
      'The drawing runs in a background worker and the ZIP is written in another, so the page stays responsive. Nothing is sent anywhere.',
    ],
    steps: [
      'Choose a PNG, JPEG or SVG, drop it on the page, or paste one.',
      'If it is not square, choose to pad it or crop it. Tick the fill option if you want transparent areas coloured.',
      'Fill in the site name, colours and the folder the files will live in.',
      'Press Make the favicons, check the tab and home-screen previews, then download favicons.zip.',
      'Unzip it into that folder and paste the tags into the head of every page.',
    ],
    tips: [
      'Start from the largest, simplest version of your mark you have. A 512 pixel square or an SVG gives every size something to work with.',
      'Look at the 16 pixel preview before you ship. If the mark is a blur at that size, use a single letter or symbol instead; the Text Favicon tool makes one.',
      'Keep favicon.ico at the root of the site even when the other files live in a folder. Browsers ask for /favicon.ico on their own.',
      'The theme colour tints the browser bar on some phones. Pick one that the page header uses.',
    ],
    faqs: [
      {
        q: 'Is my picture uploaded?',
        a: 'No. It is decoded, drawn at each size and packed into the ZIP by code running in this tab. Nothing leaves your device.',
      },
      {
        q: 'What is in the ZIP?',
        a: 'favicon.ico with 16, 32 and 48 pixel images, favicon-16x16.png, favicon-32x32.png, apple-touch-icon.png at 180 pixels, android-chrome-192x192.png and android-chrome-512x512.png, and site.webmanifest. An SVG upload adds favicon.svg.',
      },
      {
        q: 'Why is the apple-touch-icon filled with a colour?',
        a: 'An iPhone home-screen icon is a solid tile. The 180 pixel icon is filled with your background colour, or with the fill colour when you tick that option, so its corners come out the colour you chose.',
      },
      {
        q: 'Where do the tags go?',
        a: 'Inside the head element of each page. If your site uses a shared layout or template, add them there once. The paths in the tags follow the folder you typed.',
      },
      {
        q: 'I only need favicon.ico. Is there a simpler tool?',
        a: 'Yes. Image to ICO makes only the ICO file, and lets you pick which sizes go inside it, up to 256 pixels.',
      },
    ],
  },
  article: {
    heading: 'One logo, every favicon file, in about a minute',
    paragraphs: [
      'Say your logo is mark.svg, a simple shape on a transparent background. Choose it here. The page notes that it is an SVG and that it will be included as favicon.svg. Type the site name, for example Field Notes, and a short name such as Notes. Leave the folder as / to put the files at the root of the site, and press Make the favicons.',
      'The result says favicons.zip is ready, with eight files. Below that is a tab bar with the icon at real tab size next to the site name, and a home-screen tile cut to the rounded square an iPhone uses and the circle many Android launchers use. Switch the site between light and dark to see the tab icon on both. Under the previews is every size on a checkerboard, so you can see where the picture is transparent.',
      'Next come the tags. With the folder left at /, the first line is <link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">, followed by the SVG icon, the two PNGs, the apple-touch-icon, the manifest and a theme-color meta tag. Copy them into the head of your page template. Unzip the files into the root of the site so the paths match, and reload. Browsers cache favicons hard, so a private window is the quickest way to see the new one.',
      'A photo or a detailed logo is the common problem. At 16 by 16 there are 256 pixels to work with, and fine lines vanish. If the tab preview shows a smudge, crop to a single recognisable part of the logo, or make a letter icon with the Text Favicon tool and keep the full logo for the larger sizes.',
      'The tool has limits. It writes PNG images inside the ICO, which every current browser and Windows since Vista reads, but Windows XP does not. It draws from the picture you give it, so a small picture enlarged to 512 pixels looks soft, and the page warns when that will happen. It does not make Windows tile images or a browserconfig.xml. For native iOS and Android app icons, with their own folder layout and safe zones, use the App Icon Generator.',
    ],
  },
};

export default copy;
