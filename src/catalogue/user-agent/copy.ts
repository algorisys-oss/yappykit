import type { ToolCopy } from '../types';

/** User-Agent Inspector: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'User-Agent Parser: What Is My Browser, OS and Device? | YappyKit',
  seoDescription:
    'See your browser, engine, operating system and device type, read from your user-agent string, or paste any other one. It is read on the page, never sent.',
  heroTitle: 'User-Agent Inspector',
  heroNote:
    'The box starts with your own browser’s user-agent string, read on this page and never sent anywhere. Paste any other string to see what it claims, and where it is known to fib.',
  content: {
    howItWorks: [
      'Every browser sends a user-agent string with each request, naming itself, its engine and the system it runs on. The tool reads that string with a fixed set of rules, most specific first: Edge, Opera and Samsung Internet all also call themselves Chrome and Safari, so their own names are checked before the names they borrow.',
      'Crawlers and scripts are recognised too, from Googlebot and Bingbot to curl and python-requests, even when they copy a phone browser’s string.',
      'For your own browser, a second section shows what it reports outside the string: the client hints Chromium browsers offer, the screen and window size, your languages and your time zone. All of it is read on this page. Nothing is sent, stored or logged.',
    ],
    steps: [
      'Look at the results: the box is already filled with your own browser’s string.',
      'To check another string, from a server log or a bug report, paste it into the box.',
      'Read the notes under the results. They say where this kind of string is known to be wrong.',
      'Press Use my browser’s string to go back to your own.',
    ],
    tips: [
      'A user-agent string is a claim, not proof. Any script or browser extension can send any string it likes.',
      'Windows 11 still says Windows NT 10.0, and macOS has said 10.15.7 since 2020. Neither number tells you the real version.',
      'An iPad asking for desktop sites sends a Mac string. The touch points row gives it away: Macs have no touch screen.',
      'For deciding what a page should do, test for the feature itself rather than the browser name.',
    ],
    faqs: [
      {
        q: 'Is my user-agent string sent anywhere by this page?',
        a: 'No. The page reads navigator.userAgent in your browser and parses it there. Your browser does send the string to every site you visit, as it always has, but this tool adds nothing to that and stores nothing.',
      },
      {
        q: 'Why does it say Windows 10 or 11?',
        a: 'Microsoft kept the version number in the user-agent string at Windows NT 10.0 when Windows 11 came out. The string cannot tell the two apart. Chromium browsers can reveal the real version through client hints, but only when a site asks for it.',
      },
      {
        q: 'Why does Chrome show version 131.0.0.0?',
        a: 'Chromium browsers now report only their major version in the string, with zeros for the rest, to make visitors harder to fingerprint. The full version is available to sites through client hints if they ask.',
      },
      {
        q: 'Why does every browser say Mozilla?',
        a: 'History. In the 1990s sites sent better pages to Netscape, whose code name was Mozilla, so every new browser started claiming to be Mozilla to get them. Nobody could ever stop. The same thing later happened with "like Gecko", "Safari" and "Chrome".',
      },
      {
        q: 'Can it tell if a visit really came from Googlebot?',
        a: 'Only that the string says Googlebot. Anyone can send that string. Proving it takes a reverse DNS lookup of the visitor’s IP address, which a server can do and a web page cannot.',
      },
    ],
  },
  article: {
    heading: 'Reading a user-agent string, lie by lie',
    paragraphs: [
      'Here is the user-agent string Microsoft Edge sent on Windows in late 2024: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.2903.86. It names five products: Mozilla, AppleWebKit, Gecko, Chrome and Safari. Only one of them is the browser. Reading it piece by piece shows why parsing these strings is mostly about knowing which parts to ignore.',
      'Mozilla/5.0 means nothing. Netscape was called Mozilla, sites once served their best pages only to it, and so every browser since has claimed to be Mozilla. The bracket comes next. Windows NT 10.0 is Windows 10, or Windows 11, which kept the same number, so the string cannot tell them apart. Win64 and x64 say it is a 64-bit build. AppleWebKit/537.36 and "KHTML, like Gecko" are inherited from Safari and frozen at those values; Edge does not run WebKit at all but Blink, Google’s fork of it. Chrome/131.0.0.0 is true in a sense: Edge is built on Chromium 131. The three zeros are deliberate, because Chromium browsers stopped sending their full version in this string. Safari/537.36 is another borrowed name.',
      'The only part that is really Edge is the last token, Edg/131.0.2903.86. That is why a parser has to check in a careful order. If it looked for "Chrome" first, it would call Edge, Opera (OPR/) and Samsung Internet (SamsungBrowser/) all Chrome. If it looked for "Safari" first, it would call Chrome Safari. So the tool checks the rare, specific names first and the common, borrowed ones last. Paste the string above into the box and you get Microsoft Edge 131.0.2903.86 on the Blink engine, Windows 10 or 11, desktop.',
      'Apple adds two more twists. On an iPhone, Chrome sends CriOS/ instead of Chrome/, and it runs on WebKit, not Blink, because Apple allows no other engine on iOS. Every iPhone browser renders pages like Safari, whatever it is called. And since iPadOS 13 an iPad asks for desktop sites by default, sending exactly the string a Mac sends, Intel Mac OS X 10_15_7 included. That version number is frozen too: Macs on macOS 14 and 15 still say 10.15.7. The way to spot the iPad is outside the string: it reports touch points, and a Mac has none. The second section of this page shows that for your own browser.',
      'So be honest about what a user-agent string can do. It is good for reading logs, for spotting a crawler, and for a rough guess at the browser in a bug report. It is not proof of anything: any program can send any string, and curl or a scraper can pretend to be Chrome with one flag. Chromium browsers are moving the real detail into client hints (navigator.userAgentData and the Sec-CH-UA headers), which a site has to ask for. And for deciding what a page should do, testing whether the feature you need exists beats every user-agent check ever written.',
    ],
  },
};

export default copy;
