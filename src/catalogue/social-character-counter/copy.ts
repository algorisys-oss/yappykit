import type { ToolCopy } from '../types';

/** Social Media Character Counter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Social Media Character Counter: X, Threads, Bluesky and More | YappyKit',
  seoDescription:
    'Count a post against X, Threads, Bluesky, Mastodon, Instagram, LinkedIn, YouTube and TikTok limits at once, each counted the way that network counts links and emoji.',
  heroTitle: 'Social Media Character Counter',
  heroNote:
    'Type or paste a post. It is measured against nine limits at once, each counted the way that network counts, so a link on X costs 23 and an emoji on Threads costs its bytes.',
  content: {
    howItWorks: [
      'The big number is the characters you see, where an emoji or a flag is one. Under it, each network has its own count, because they do not count the same way.',
      'X counts every link as 23 characters, however long, and counts emoji and Chinese, Japanese or Korean characters as 2. Mastodon also counts links as 23, and counts a mention of @user@server as just @user.',
      'Threads counts each emoji as its size in UTF-8 bytes, so most emoji cost 4. Bluesky counts what you see, so an emoji costs 1. The others are counted as characters you see.',
      'Counting runs in your browser as you type. Nothing is uploaded.',
    ],
    steps: [
      'Type or paste your post into the box, or open a text file.',
      'Read the line under the big number: it names every network the post is too long for.',
      'Check the list for how many characters you have left, or how many to cut, on each network.',
      'Edit until the networks you post to are within their limits.',
    ],
    tips: [
      'On X, do not shorten links to save characters. Every link counts as 23 anyway.',
      'If a post is close to the Threads limit, emoji are the cheapest thing to cut: each costs 3 or 4.',
      'For a YouTube title, aim for about 70 characters even though 100 is allowed. Search results often cut longer titles.',
      'For a post too long for any single network, the Thread Splitter breaks it into numbered posts.',
    ],
    faqs: [
      {
        q: 'Why does X show a different count from the others?',
        a: 'X weights characters. Latin letters, punctuation and most accented letters count 1. Emoji and Chinese, Japanese and Korean characters count 2, and every link counts 23. So a post with a long link can be shorter on X than anywhere else, and a post in Japanese longer.',
      },
      {
        q: 'Are these limits current?',
        a: 'They were checked in December 2026 against each network\'s own documentation where one exists. Networks change limits and counting rules without notice, so if a post is within a few characters of a limit, check it in the app.',
      },
      {
        q: 'What about X Premium?',
        a: 'Premium accounts on X can post up to 25,000 characters. The list uses the standard 280, which is what most readers see before "Show more" and what applies to everyone else.',
      },
      {
        q: 'Is my text uploaded?',
        a: 'No. Everything is counted in your browser. The per-network list takes up to 50,000 characters, ten times the longest limit here, so it stays quick while you type.',
      },
    ],
  },
  article: {
    heading: 'One post, nine limits, and four ways of counting',
    paragraphs: [
      'Posting the same announcement to several networks means meeting several limits, and they are not counted the same way. A count of the characters you see is right for some networks and wrong for others. This page measures one text against each network\'s limit using that network\'s own rules, so you can see at a glance where it fits and where it runs over.',
      'Take the example post on this page: a bakery announcing a new shop, with three emoji and a 59-character link. It is 229 characters as you see them. On X it counts 196, because the link costs 23 instead of 59, and each of the three emoji costs 2 instead of 1. On Threads it counts 237, because Meta counts each emoji as its UTF-8 bytes: the croissant and the party popper cost 4 each and the coffee cup 3. On Mastodon it counts 193, because the link costs 23. Bluesky counts 229, one per character seen. The post fits every network\'s post limit, and the line under the big number says it is too long for one thing only: a YouTube title, where 100 is the maximum.',
      'The rules come from each network\'s documentation. X\'s weighting is published in its twitter-text library: a link is 23, characters from U+0000 to U+10FF (Latin, Greek, Cyrillic, Arabic, Hebrew and the Indian scripts among them) and most general punctuation count 1, and everything else, including emoji and Chinese, Japanese and Korean characters, counts 2. Bluesky\'s post format sets a limit of 300 grapheme clusters, the characters a reader sees. Mastodon\'s documentation says links count as 23 and that only the user name of a remote mention counts. Meta\'s Threads documentation gives the 500 limit and the byte rule for emoji. Instagram captions allow 2,200 characters, LinkedIn posts 3,000, YouTube titles 100 and descriptions 5,000.',
      'Two rows need a word of caution. TikTok does not publish its in-app caption limit; 4,000 is the figure widely reported for the app, while tools that post through TikTok\'s official interface stop at 2,200. Mastodon\'s 500 is the default, and many servers set their own. Each row has a short note with details like these.',
      'The limits of this tool follow from the same facts. Networks change their limits and counting rules without notice, and these were checked in December 2026. X also turns some bare domains such as example.com into links and counts them as 23; this counter does that only for links that start with http or www. Bluesky\'s app shortens long links before posting, so a link may cost less there than shown. Instagram, LinkedIn, YouTube and TikTok do not document how they count emoji, so their rows count characters as you see them. The per-network list takes up to 50,000 characters.',
    ],
  },
};

export default copy;
