import type { ToolCopy } from '../types';

/** URL Cleaner: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'URL Cleaner: Remove utm_, fbclid and gclid from Links | YappyKit',
  seoDescription:
    'Paste a link, or a whole message full of links, and get them back without utm_ tags, fbclid, gclid, msclkid and other tracking parameters. The rest of each link is untouched.',
  heroTitle: 'URL Cleaner',
  heroNote:
    'Paste a link before you share it, or a whole email or message with links in it. Tracking parameters come out; everything else stays exactly as it was.',
  content: {
    howItWorks: [
      'Every http or https link in the text is found and its query string is checked one parameter at a time. Any name starting with utm_ is removed, and so are the click ids of the big ad and email platforms: fbclid, gclid, dclid, gbraid, wbraid, msclkid, yclid, ttclid, twclid, mc_cid, mc_eid, _hsenc, igshid and about twenty more.',
      'A few names only track on certain sites, so they are removed only there: si on YouTube and Spotify, igsh on Instagram, s and t on X and Twitter. On any other site those names are left alone, because there they may mean something.',
      'The link is edited as text, not rebuilt, so a link with nothing to remove comes back byte for byte. The # part, the path and the other parameters keep their order and their spelling. Everything runs on this page.',
    ],
    steps: [
      'Paste one link, a list of links, or a whole message into the first box.',
      'Read the Clean result below. The line under it says how many links were checked and how many parameters were removed.',
      'Press Copy result and share the clean version.',
    ],
    tips: [
      'Paste a whole newsletter or chat thread at once. Text around the links is kept, and a full stop or bracket after a link is not treated as part of it.',
      'Parameters such as id, page, q or size are kept, because the page usually needs them. Only names known to track are removed.',
      'If a link still looks long, it may be a redirect, such as a link starting with l.facebook.com or google.com/url. Open it, then clean the address you land on.',
      'Short links such as bit.ly hide their target. This page does not open them, so it cannot clean what is behind them.',
    ],
    faqs: [
      {
        q: 'What are utm_ parameters?',
        a: 'Tags such as utm_source, utm_medium and utm_campaign that tell a site\'s analytics where a visitor came from. They were made by Urchin, the analytics company Google bought, and every analytics tool reads them. The page works the same without them.',
      },
      {
        q: 'What are fbclid and gclid?',
        a: 'Click ids. fbclid is added by Facebook and gclid by Google Ads when someone clicks a link. Each one is unique to a click, so it can tie your visit back to the ad or post you clicked. Removing it does not change the page you see.',
      },
      {
        q: 'Can removing a parameter break the link?',
        a: 'Rarely. The list holds only parameters made for tracking. A site could in theory refuse a visit without its click id, but this is very unusual. Parameters the page needs, such as an id or a search term, are never touched.',
      },
      {
        q: 'Does it follow redirects or expand short links?',
        a: 'No. It only edits the text you paste and never opens a link. That is why it cannot clean what is behind a bit.ly link or a redirect, and also why nothing you paste is sent anywhere.',
      },
    ],
  },
  article: {
    heading: 'What a shared link says about you, and the part you can delete',
    paragraphs: [
      'Copy a link from a newsletter, an ad or an app\'s share button and it often comes with a tail. The address of the page is at the front, and after the question mark come parameters that have nothing to do with the page: where you saw the link, which campaign sent it, and often a unique id for your click. When you share that link, the tail goes with it, and the next person\'s visit is counted as part of your click.',
      'Here is a typical one: https://shop.example.com/boots?size=9&utm_source=newsletter&utm_medium=email&fbclid=IwAR2x#reviews. The page is the boots page, size=9 picks the size, and #reviews jumps to the reviews. utm_source and utm_medium tell the shop\'s analytics the visit came from an email newsletter. fbclid is a click id added by Facebook. Paste it into the box above and you get https://shop.example.com/boots?size=9#reviews. Three parameters are gone, the size and the jump to the reviews are kept, and the page you open is the same.',
      'Two kinds of parameter are removed. The utm_ tags are campaign labels. They are not unique to you, but they still say where you found the link. Click ids such as fbclid, gclid from Google Ads and msclkid from Microsoft Ads are different: each one is generated for a single click, so the platform can tie a visit, and anything you buy, back to the person who clicked. Some names are only removed on the sites that use them for tracking. On YouTube and Spotify, si is a share id that links the person who shared to the people who opened it. On another site, si might be a real setting, so it is kept.',
      'The cleaning is deliberately careful with the rest of the link. It does not rebuild the address through the browser\'s URL parser, which would change the case of the host name and re-encode characters in the path. Instead the query string is edited as text: the parameters to drop are cut out and everything else, including its order and its escapes, stays as it was. When the text is a whole message, each link ends where the sentence does, so a full stop or a closing bracket after a link stays in the message and not in the URL.',
      'There are limits. The list covers the tracking parameters in common use, not every one a site could invent, so a less common tag may stay. Redirect links, such as the ones Google and Facebook wrap around outbound links, carry the real address inside a parameter, and short links such as bit.ly hide it on a server. This page never opens a link, so it cannot unwrap either kind. Open the link first, then clean the address you land on.',
    ],
  },
};

export default copy;
