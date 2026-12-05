import type { ToolCopy } from '../types';

/** PDF Presentation: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Present a PDF Full Screen as Slides, With a Timer | YappyKit',
  seoDescription:
    'Show a PDF deck as full-screen slides in your browser. Arrow keys, Space, Page Up and Down or a clicker move the slides, with a page counter and timer.',
  heroTitle: 'PDF Presentation',
  heroNote:
    'Turn any PDF into a full-screen slide show. Keys, a clicker or a click move between slides, and a timer runs while you talk. The file is not uploaded.',
  content: {
    howItWorks: [
      'The PDF is opened by pdf.js inside this tab. Start presentation asks the browser for full screen and shows one page at a time, drawn to fit the screen.',
      'Most presentation clickers send Page Down and Page Up, so they work here with no setup. The keyboard works too: arrows, Space and Enter go forward, Backspace goes back.',
      'Only the slide on screen is drawn. Moving on redraws the same canvas, so a deck of 200 slides uses no more memory than a deck of 5.',
    ],
    steps: [
      'Choose the PDF of your slides, or paste it with Ctrl+V.',
      'Press Start presentation. The page goes full screen and the timer starts.',
      'Move with the arrow keys, Space, Page Up and Page Down, a clicker, or a click. A click on the left quarter of the screen goes back.',
      'Press Esc or Stop to finish. Start again to continue from the slide you stopped on.',
    ],
    tips: [
      'Export your slides to PDF from PowerPoint, Keynote or Google Slides first. Animations and builds do not survive that export; each slide becomes one page.',
      'Home jumps to the first slide and End to the last.',
      'On an iPhone, the browser does not allow full screen for a page like this, so the slides fill the window instead.',
      'The timer counts up from the moment you press Start, so you can see how long you have been speaking.',
    ],
    faqs: [
      { q: 'Does it work with a presentation clicker?', a: 'Yes, for the usual kind. Most clickers act as a keyboard and send Page Down and Page Up, or the arrow keys, and all of those move the slides here.' },
      { q: 'Is there a presenter view with notes?', a: 'No. There is one screen with the slide, the slide number and the timer. A PDF export of slides usually leaves the speaker notes out anyway.' },
      { q: 'Will my animations play?', a: 'No. A PDF has one fixed picture per page. Export the deck with each build step as its own slide if you need them.' },
      { q: 'Is my deck uploaded?', a: 'No. The PDF is opened in your browser tab. You can present offline once this page has loaded.' },
      { q: 'Why does it not go full screen on my phone?', a: 'Some browsers, Safari on iPhone in particular, do not let a web page take over the screen this way. The slides then fill the browser window, and the page tells you so.' },
    ],
  },
  article: {
    heading: 'Presenting from a PDF: what full screen in a browser can and cannot do',
    paragraphs: [
      'A PDF is often the safest way to bring slides to a talk. It looks the same on any machine, it needs no copy of PowerPoint or Keynote, and the fonts are inside the file. What a PDF reader usually lacks is a proper slide mode: one page, filling the screen, with nothing else in view. This page adds that, using the browser’s Fullscreen API, the same feature video players use to take over the screen.',
      'When you press Start, the page asks the browser to put one element, the slide area, into full screen. The browser only allows that in direct response to a click or a key press, which is why there is a button rather than an automatic start. Each slide is drawn by pdf.js at the size that fits the screen whole, keeping its shape, with a thin strip at the bottom for the slide number, the timer and three buttons. On a projector at 1920 by 1080 that is a sharp, freshly drawn page, not a small page stretched up.',
      'Moving between slides follows the keys people already use. Right arrow, Down arrow, Space, Enter and Page Down go forward. Left arrow, Up arrow, Page Up and Backspace go back. Home and End go to the ends. Most wireless presentation clickers present themselves to the computer as a keyboard and send Page Down and Page Up, so they work without any setting. A mouse click goes forward, unless it lands in the left quarter of the screen, which goes back. Forward is what a click almost always means, so it gets the larger target.',
      'Only one slide exists as a drawing at any moment. When you move on, the same area is redrawn with the next page, and the old drawing stays visible until the new one is ready, so there is no blank flash between slides. That keeps memory flat however long the deck is. The timer counts up from the moment you press Start and shows minutes and seconds, adding hours only if you go past sixty minutes.',
      'Some things are out of reach, and it is better to know before you are on stage. A presenter view on a second screen, with notes and the next slide, is not included: it would need a second window kept in step with this one, and a PDF export of slides usually drops the notes anyway. Animations do not exist in a PDF. And some browsers, Safari on iPhone in particular, do not offer full screen for a page element at all. There the slides fill the browser window instead, and the page says so rather than failing quietly.',
    ],
  },
};

export default copy;
