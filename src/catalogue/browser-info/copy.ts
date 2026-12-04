import type { ToolCopy } from '../types';

/** Browser Info: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'What Is My Browser? Browser, Screen and Feature Info | YappyKit',
  seoDescription:
    'See what your browser reports about itself: browser, version, system, screen and window size, pixel ratio, languages, time zone and supported features. Copy it all for a bug report.',
  heroTitle: 'Browser Info',
  heroNote:
    'Everything your browser tells a web page about itself, on one page: which browser and system, the screen, the language and time zone, and which features work. Copy it all into a bug report.',
  content: {
    howItWorks: [
      'The page reads values the browser already gives every site: the user-agent string, the screen and window sizes, the pixel ratio, the language list, the time zone, and a few settings such as cookies and the colour scheme.',
      'The user-agent string is read into a browser name, engine, operating system and device type, with a note wherever the string is known to hide the truth.',
      'The features list is the same check YappyKit tools run before they start, such as Web Workers, WebAssembly and WebCodecs. Nothing is sent anywhere: the values are read and shown on this page only.',
    ],
    steps: [
      'Open the page in the browser you want to check. The values fill in at once.',
      'Resize the window or zoom if you want to see the viewport and pixel ratio change.',
      'Press Copy all results to copy every value as plain text.',
      'Paste the text into your bug report, support ticket or email.',
    ],
    tips: [
      'Support teams ask for the browser version first. The copied text starts with it, so paste it at the top of a report.',
      'Open this page in each browser that shows a bug, and compare the two lists. The difference is often the cause.',
      'If a YappyKit tool says your browser lacks a feature, the features list shows which one, so you can check it in a newer browser.',
    ],
    faqs: [
      {
        q: 'Is any of this sent anywhere?',
        a: 'No. The page reads the values in your browser and shows them to you. Nothing is uploaded, stored or logged. Copying puts the text on your clipboard, and it goes only where you paste it.',
      },
      {
        q: 'Why does it say Windows 10 or 11, or macOS 10.15.7?',
        a: 'Browsers no longer put the exact system version in the user-agent string. Windows 11 still says Windows NT 10.0, and Mac browsers keep the version frozen at 10.15.7. The page says so rather than guessing.',
      },
      {
        q: 'Why is the screen size smaller than my monitor?',
        a: 'Pages measure in CSS pixels. A 2560 by 1440 monitor at 200% scaling reports 1280 by 720 with a pixel ratio of 2. The row below it multiplies the two to show the size in device pixels.',
      },
      {
        q: 'Why does the CPU thread count look low?',
        a: 'The browser reports logical processors, and some browsers round the number down or cap it, because an exact count helps sites fingerprint you. Treat it as a rough figure.',
      },
    ],
  },
  article: {
    heading: 'What a browser tells every website, and what it means',
    paragraphs: [
      'Every page you open can read a set of facts about your browser without asking. This page shows that set, plainly, so you can see it and copy it. Support teams ask for most of these values when something breaks, and typing them in by hand is slow and error-prone. One copy gives them all in a form a developer can read.',
      'The user-agent string is the oldest of these facts, and the least honest. Nearly every browser starts it with Mozilla/5.0 for historical reasons. Chrome names Safari in it, and Edge names Chrome. Chromium browsers now send only the major version, followed by zeros, such as Chrome/131.0.0.0. Windows 11 reports itself as Windows NT 10.0, and Mac browsers freeze the system version at 10.15.7. The page reads the string the way a person would and adds a note wherever the string is known to mislead.',
      'Sizes come in two kinds of pixels. Pages work in CSS pixels, and a screen has device pixels. The device pixel ratio links them: on a phone with a ratio of 3, a 390 pixel wide page uses 1,170 physical pixels. The viewport is the inside of the browser window, which is what a page can actually draw in. Zooming the page changes the ratio and the viewport in Chrome, Edge and Firefox, so these two rows are the ones to check when a layout looks wrong at one zoom level only.',
      'The features list shows which of the web platform features that YappyKit tools rely on are present here. A video tool needs WebCodecs to encode quickly. A tool that runs work in the background needs Web Workers. Some features also depend on the page rather than the browser: a page is cross-origin isolated only when the server sends the right headers, so that row can say No on one site and Yes on another in the same browser.',
      'The page has limits. It can only show what the browser chooses to report, and browsers report less every year to protect privacy, so some values are rounded or left out. A browser extension or a privacy setting can change any of them, including the user-agent string. The features list says whether a feature exists, not whether it works well on your hardware. And the online row means the browser has a network connection, not that the internet is reachable through it.',
    ],
  },
};

export default copy;
