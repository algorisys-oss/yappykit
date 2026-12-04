import type { ToolCopy } from '../types';

/** Extract URLs: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Extract URLs: Pull Every Link out of Text | YappyKit',
  seoDescription:
    'Paste a page, a chat log or a document and get every link in it, one per line, with trailing punctuation removed and repeats left out. Runs in your browser.',
  heroTitle: 'Extract URLs',
  heroNote:
    'Paste any text. Every link that starts with http://, https:// or www. is listed one per line, ready to copy.',
  content: {
    howItWorks: [
      'A link starts at http://, https:// or www. and runs until a space, a quote mark or an angle bracket. That is how most chat apps and mail clients decide where a link ends, too.',
      'Punctuation at the end belongs to the sentence, not the link, so a full stop, comma or question mark after a link is dropped. A closing bracket is kept only when the link opened one, so a Wikipedia address ending in _(film) stays whole.',
      'Repeats are left out unless you switch that off. Links are compared exactly, because the path part of a web address can care about capital letters.',
    ],
    steps: [
      'Paste the text into the box: a chat export, an email, the source of a page, or notes.',
      'Read the count to see how many links were found and how many repeats were left out.',
      'Press Copy list, or download the list as a .txt file.',
      'Untick "List each one once" to keep every occurrence in order.',
    ],
    tips: [
      'To get the links from a web page, paste its source (Ctrl+U in most browsers) rather than its visible text. Visible text only shows the words of a link, not its address.',
      'Tracking tags such as utm_source stay on the links. Run the list through the URL Cleaner to strip them.',
      'A link wrapped over two lines in an email is cut at the line break. Join the line first if the result looks short.',
    ],
    faqs: [
      {
        q: 'Why is example.com on its own not found?',
        a: 'Without http:// or www. in front, a domain looks like any word with a dot in it, such as file.txt or Node.js. Guessing would fill the list with false links, so the tool only takes text that clearly starts as a link.',
      },
      {
        q: 'Does it find mailto: or ftp: links?',
        a: 'No. It finds web links only. Use Extract Emails for email addresses.',
      },
      {
        q: 'Does it open or check the links?',
        a: 'No. The page never visits any link it finds and sends nothing anywhere. It only reads the text you pasted, in your browser.',
      },
    ],
  },
  article: {
    heading: 'Collecting the links from a week of team chat',
    paragraphs: [
      'Picture a team channel where people shared articles, tickets and documents all week. On Friday you want a list of everything that was linked, for the weekly notes. Export the channel or select the messages, paste them into the box, and the links come out one per line, each once.',
      'Here is a short example. The text "See https://example.com/a_(b), www.test.org/x?y=1. and http://x.io!" gives three links: https://example.com/a_(b), www.test.org/x?y=1 and http://x.io. The first keeps its closing bracket, because the link opened that bracket itself. The comma after it is dropped. The full stop after the query string and the exclamation mark after the last link are dropped too, because a sentence put them there.',
      'This trimming matters more than it looks. A link copied with a stray full stop on the end often goes to a "page not found" error, and a link cut short at a bracket goes to the wrong page. The rule here is the one most chat apps use: end-of-sentence punctuation is dropped, and brackets stay only when they balance.',
      'The count line tells you how many links were in the text and how many repeats were left out. If the same document was shared five times, you see it once, with a note that four repeats were removed. Untick "List each one once" if the order and the repeats matter, for example to see what was shared most often.',
      'There are limits. A bare domain such as example.com is not found, because it cannot be told apart from a file name. Links inside HTML attributes are found when you paste the page source, but relative links such as /about are not, since they do not start with http or www. A link broken over two lines is cut where the line breaks. And the tool does not check that any link works: it reads text and never visits the addresses it finds.',
    ],
  },
};

export default copy;
