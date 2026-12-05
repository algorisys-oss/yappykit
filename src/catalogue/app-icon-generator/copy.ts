import type { ToolCopy } from '../types';

/** App Icon Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'App Icon Generator: iOS, Android and PWA Icon Sizes | YappyKit',
  seoDescription:
    'Make every iOS, Android and PWA icon size from one square picture, with adaptive and maskable safe zones, in a ZIP with the right folders. No upload.',
  heroTitle: 'App Icon Generator',
  heroNote:
    'Choose one square picture and get the icon sizes an iOS app, an Android app and an installable web app need, in folders ready to copy in. It is drawn on this device and never uploaded.',
  content: {
    howItWorks: [
      'The picture is drawn at 27 sizes in a background worker. iOS gets a 1024 pixel icon in an AppIcon.appiconset folder with its Contents.json, which is all Xcode 14 and later needs, plus the older 2x and 3x sizes in a separate folder for projects that still list them.',
      'Android gets launcher icons at 48 dp and adaptive icon foreground layers at 108 dp, each at mdpi, hdpi, xhdpi, xxhdpi and xxxhdpi, which are 1, 1.5, 2, 3 and 4 times those sizes. The ZIP also holds the adaptive icon XML, and a colour resource for the background layer. The 512 pixel icon for the Google Play listing sits in its own google-play folder, since only resources belong in res.',
      'The web folder has 192 and 512 pixel icons for a manifest, the same two as maskable icons, and a 180 pixel apple-touch-icon.',
      'Launchers cut icons to their own shapes. On an adaptive layer only the centre 66 of 108 dp is sure to show, and a maskable web icon keeps its content inside a centre circle 80% of the width. Adaptive and maskable icons are shrunk to fit those zones on their own.',
    ],
    steps: [
      'Choose a square PNG of 1024 pixels or more, drop it on the page, or paste one.',
      'Set the background colour and, if the picture runs to its edges, some space around it.',
      'Check the launcher previews and the dashed safe-zone circles.',
      'Press Make the icons and download app-icons.zip.',
      'Copy each folder into your project: ios into the asset catalogue, android into res, web next to your manifest.',
    ],
    tips: [
      'Use a picture with a transparent background. The tool adds your background colour where each platform needs one.',
      'App Store icons may not be transparent, so every iOS size is filled with the background colour.',
      'If the adaptive previews cut off part of your mark, raise the space around the picture until it sits inside the dashed circle.',
      'Pick a hex colour for the background. Android colour resources take hex only.',
    ],
    faqs: [
      {
        q: 'Is my picture uploaded?',
        a: 'No. It is drawn at every size and zipped by code running in this tab. Nothing leaves your device.',
      },
      {
        q: 'Why is there only one icon in AppIcon.appiconset?',
        a: 'Since Xcode 14, an asset catalogue can hold a single 1024 by 1024 icon and Xcode makes the smaller sizes from it. The older sizes are in ios/older-sizes for projects that still list each one.',
      },
      {
        q: 'What is a safe zone?',
        a: 'The part of an icon that every mask shape keeps. Android launchers may cut an adaptive icon to a circle, a squircle or a rounded square, and only the centre 66 dp of its 108 dp layer survives all of them. Maskable web icons keep the centre circle of 80% of the width.',
      },
      {
        q: 'Where do the Android files go?',
        a: 'Into app/src/main/res of your project. The mipmap folders hold the PNGs, mipmap-anydpi-v26 holds the adaptive icon XML, and values holds the background colour. Merge them with what is there rather than replacing the folders.',
      },
    ],
  },
  article: {
    heading: 'From one logo to the icons for three platforms',
    paragraphs: [
      'Say you have logo.png, 1024 by 1024 pixels, a white mark on a transparent background, and an app that ships on iOS, Android and the web. Choose the file here and set Background to your brand colour, for example #2457ff. Leave the space around the picture at 0 to start.',
      'The previews show the icon four ways. The iPhone tile is the full picture on the background with rounded corners. The two Android previews are the adaptive foreground cut to a circle and a squircle. The adaptive safe zone preview shows the whole 108 dp layer with a dashed circle for the 66 dp safe zone and a dashed square for the 72 dp a launcher can show at most. The maskable preview shows the web icon with its 80% circle.',
      'If your mark runs to the edges of its square, the iPhone tile will look crowded. Raise the space around the picture to 10% or 15%. The adaptive and maskable icons already sit inside their safe zones, and the space is added inside that zone too.',
      'Press Make the icons. The result says app-icons.zip is ready with 30 files in ios, android, google-play and web folders, and lists every path. Copy ios/AppIcon.appiconset over the one in your Xcode project. Copy the contents of the android folder into app/src/main/res. List web/icon-192.png and web/icon-512.png in your web app manifest, and the two maskable icons with "purpose": "maskable".',
      'The tool has limits. It uses one picture for every size, so it cannot simplify a detailed logo for the small iOS settings icons. It writes no round legacy Android icon, no monochrome themed icon and no iOS dark or tinted variants. It does not edit your manifest or your project files. A picture smaller than 1024 pixels is enlarged for the large sizes, and the page warns when that happens.',
    ],
  },
};

export default copy;
