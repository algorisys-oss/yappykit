import type { ToolCopy } from '../types';

/** Dark Mode for Any Website: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Dark Mode for Any Website, No Extension Needed | YappyKit',
  seoDescription:
    'Turn any website dark with one click from your bookmarks bar. No extension to install, no permission to read your pages, and photos keep their colours.',
  heroTitle: 'Dark Mode for Any Website',
  heroNote:
    'Pick how dark you want it, then drag the button to your bookmarks bar. Click it on any website to turn the page dark, and click it again to turn it back. Nothing to install, and it sends nothing anywhere.',
  content: {
    howItWorks: [
      'A bookmarklet is a bookmark that holds a few lines of code instead of a web address. When you click it, your browser runs that code on the page you are looking at.',
      'This one adds a single style rule to the page. The rule inverts the colours, so the white background goes dark and the black text goes light, then turns the hues half a circle so blue links stay blue. Photos, videos and embedded players get the opposite rule, so the two cancel out and pictures keep their own colours. Very strong colours, such as a bright red, come back a little muted.',
      'The code is all in the bookmark. It loads nothing from YappyKit or anywhere else, it reads nothing from the page, and it stops working the moment you leave or reload the page.',
    ],
    steps: [
      'Choose Dim, Dark or Night, and decide whether photos and videos keep their own colours.',
      'Show your bookmarks bar. In most browsers that is Ctrl+Shift+B, or Cmd+Shift+B on a Mac.',
      'Drag the Dark mode button onto the bar.',
      'Open any website and click the bookmark. Click it again to undo.',
    ],
    tips: [
      'Dim leaves a charcoal background, which is easiest on the eyes in a lit room. Night goes fully black and also dims and warms the screen, photos included, for reading in bed.',
      'On a site that is already dark, the bookmark turns it light. Click it again to put it back.',
      'The page goes back to normal when you reload it or follow a link. Click the bookmark again on the next page.',
      'To change level, drag a new button to the bar and delete the old bookmark.',
    ],
    faqs: [
      {
        q: 'Does this work on a phone?',
        a: 'Yes, with a little setup. Copy the code below the button, bookmark any page, then edit that bookmark and paste the code in place of its address. In Safari on iPhone, open the page you want dark, then tap the bookmark. In Chrome on Android, type the bookmark’s name in the address bar and tap it in the suggestions.',
      },
      {
        q: 'How is this different from the Dark Reader extension?',
        a: 'Dark Reader rebuilds each site’s colours one by one, so its results are often nicer. To do that it needs permission to read and change everything on every site you visit, all the time. This bookmark has no permissions and runs only on the page where you click it. It is a filter, not a redesign, so some pages will look less polished.',
      },
      {
        q: 'Why are some parts of a page still light, or oddly coloured?',
        a: 'Pictures that a site sets as a CSS background, rather than as a normal image, are not recognised as pictures, so they invert like everything else. Brand colours also shift a little: a filter cannot know which colours a designer chose on purpose.',
      },
      {
        q: 'Why does nothing happen on some pages?',
        a: 'Browsers never run bookmarklets on their own pages, such as the new tab page, settings or the extension store. A few websites also block them with strict security settings. Browsers older than Safari 16.4, Chrome 73 or Firefox 101 lack the feature the bookmark uses.',
      },
      {
        q: 'Is it safe to put code in my bookmarks?',
        a: 'Only add code you trust, because a bookmarklet runs with the same access as the page. This one only adds and removes a style rule. You can read the full code below the button before you use it.',
      },
    ],
  },
  article: {
    heading: 'How a two-line filter darkens a page and leaves photos alone',
    paragraphs: [
      'The whole trick is the CSS filter property, set on the html element so it covers everything on the page. invert() swaps every colour for its opposite: white becomes black, black becomes white, and a light grey becomes a dark grey. On its own that would also swap the hues, turning a blue link orange and a green button pink. hue-rotate(180deg) turns the colour wheel half a circle and puts each hue back where it was.',
      'Inverting all the way gives a pure black background with pure white text, which many people find harsh. So Dim inverts by 85 percent and Dark by 92 percent. At 85 percent, white becomes a charcoal close to #262626 and black text becomes a soft #d9d9d9. Night inverts fully and then lowers brightness to 85 percent and adds a little sepia, the way a phone’s night shift does.',
      'Photos are the hard part, because an inverted photo looks like a film negative. Each picture gets its own filter that the page filter then undoes. A full inversion is its own opposite, so for Night the picture is simply inverted twice. A partial inversion is not: inverting 92 percent of the way twice does not bring you back. Some algebra shows that a full invert followed by contrast(1 ÷ (2 × 0.92 − 1)), which is about contrast(1.19), cancels it. Greys and soft colours come back exactly. Two things do not. The very darkest and very brightest tones, the outer 8 percent at the Dark level, clip to black or white. And very strong colours come back muted: the dark-mode version of a bright red is brighter than a screen can show, so it clips on the way through, and a red of 200, 60, 40 returns as about 175, 79, 59. It is still clearly red, not a negative.',
      'One more detail matters. On a page that sets no background colour, the white you see is the browser’s own canvas, which sits behind the html element and ignores its filter. So when the page has no background of its own, the bookmark gives the html element one: the body’s colour if it has one, or white. That background is then inverted with everything else, and the page goes dark from edge to edge.',
      'There are honest limits. A site that is already dark turns light. Pictures set as CSS backgrounds invert, because they are not image elements. Text drawn on a canvas, such as some online editors and maps, is treated as a picture and stays light. For pages you read every day, an extension or the site’s own dark theme will look better. This bookmark is for everything else: one click, no install, and nothing left behind when you close the tab.',
    ],
  },
};

export default copy;
