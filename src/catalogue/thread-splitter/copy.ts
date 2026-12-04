import type { ToolCopy } from '../types';

/** Thread Splitter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Thread Splitter: Long Text to Numbered Posts for X and Threads | YappyKit',
  seoDescription:
    'Split long text into a numbered thread for X, Threads, Bluesky or Mastodon. Posts break between sentences, the 1/7 numbers are counted in the limit, and links count as each network counts them.',
  heroTitle: 'Thread Splitter',
  heroNote:
    'Paste a long text and pick where you are posting. It is split into numbered posts that each fit, broken between sentences wherever possible, ready to copy one by one.',
  content: {
    howItWorks: [
      'Each post takes as many whole sentences as fit. A sentence too long for one post is split between words, and a single word too long for a post, such as a pasted code, is split inside the word.',
      'The number, such as 3/7, is counted as part of each post, with the space before it. If the thread passes nine posts, every post makes room for a two-digit number.',
      'Each network is counted its own way: on X a link costs 23 and an emoji 2, on Threads an emoji costs its bytes, on Bluesky one per character you see, and on Mastodon a link costs 23.',
      'Paragraph breaks are kept inside a post. Text that already fits in one post comes back as one post, without a number.',
    ],
    steps: [
      'Pick where you are posting, or choose Another limit and type it.',
      'Pick where the numbers go: at the end, at the start, or nowhere.',
      'Paste the long text into the box. The posts appear below as you type.',
      'Press Copy post 1, paste it, and go on down the list. Copy all gives you every post separated by blank lines.',
    ],
    tips: [
      'Write the first sentence as the hook. It is the only part of the thread most people see.',
      'Put a link in the last post rather than the first, so the thread is read before anyone leaves it.',
      'If a post breaks somewhere awkward, add a paragraph break or shorten a sentence and the split moves.',
    ],
    faqs: [
      {
        q: 'Why is the number counted in the limit?',
        a: 'Because the network counts it. "1/7" plus a space is four characters, and a post that fits only without them is refused once you add them. Every post here fits with its number included.',
      },
      {
        q: 'Does it break sentences in the middle?',
        a: 'Only when a single sentence is longer than a post. Otherwise posts end at a full stop, question mark or exclamation mark. It knows that "Dr." and initials such as "J. K." do not end a sentence.',
      },
      {
        q: 'Which networks can I split for?',
        a: 'X at 280, Threads at 500, Bluesky at 300 and Mastodon at its default of 500, each counted the way that network counts. Another limit counts characters as you see them, for a Mastodon server with its own limit or any other site.',
      },
      {
        q: 'Is my text uploaded?',
        a: 'No. Splitting runs in your browser as you type. The page takes up to 100,000 characters, several hundred posts, at a time.',
      },
    ],
  },
  article: {
    heading: 'Turning a release announcement into a thread',
    paragraphs: [
      'A thread is a long text broken into posts, each short enough for the network, usually numbered so readers know how far they have to go. Splitting one by hand means counting characters, finding a good place to break, and then redoing the count once you add "1/4" to every post. This page does all of that as you type.',
      'Here is a worked example. Take a 782-character release note for an app: "We shipped version 2 of our app today." followed by paragraphs on offline mode, faster search and the end of ads, and closing with a link to the full release notes. Split for X with numbers at the end, it becomes 4 posts for X (Twitter), each within 280. The first post holds the first three sentences and counts 137. The third is the fullest, at 267 out of 280, because adding the next sentence would have run over. The last post holds the thank-you and the 60-character link, which X counts as 23, so the whole post counts 141.',
      'The splitting follows a fixed order of preference. A post ends between sentences if it can. A sentence counts as ending at a full stop, question mark or exclamation mark followed by a space, except after a title such as "Dr." or an initial, and except when the next word starts with a small letter. Only when one sentence is too long for a whole post is it split between words, and only when a single word is too long for a post is it split inside the word. Paragraph breaks are kept inside a post.',
      'The numbers are part of the limit. "3/7" and the space before it cost four characters on every post, and a thread of ten or more posts needs five or more. The tool checks each post with the widest number the thread will need, so no post runs over once numbered. Each network is counted its own way: links cost 23 on X and Mastodon, emoji cost their bytes on Threads, and Bluesky counts what you see.',
      'There are limits. The tool does not post anything; you copy each post and publish it yourself. It reads sentence ends by punctuation, so an abbreviation it does not know, such as "approx." before a number, may end a post a sentence early, which is harmless but not ideal. Very long single words are split inside the word as a last resort. A Mastodon server with its own limit needs Another limit, which counts characters as you see them rather than counting links as 23. Text over 100,000 characters is refused so the page stays responsive.',
    ],
  },
};

export default copy;
