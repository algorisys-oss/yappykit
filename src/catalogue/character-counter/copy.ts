import type { ToolCopy } from '../types';

/** Character Counter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Character Counter: Check Posts, Meta Tags and SMS Limits | YappyKit',
  seoDescription:
    'Count characters with and without spaces, and see at a glance whether your text fits an X post, a meta description, a page title or a single text message.',
  heroTitle: 'Character Counter',
  heroNote:
    'Type or paste your text. The count updates as you type, and the list below shows how much room is left for an X post, a meta description, a text message and more.',
  content: {
    howItWorks: [
      'Characters are counted the way you see them. An accented letter is one character, and so is an emoji, even a family emoji built from several joined parts.',
      '"Without spaces" leaves out every space, tab and line break. The UTF-8 figure is the number of bytes the text takes when it is stored or sent, which is what some databases and forms limit.',
      'The text message check works out which alphabet your phone would send the message in, and how many messages it would be split into.',
    ],
    steps: [
      'Paste or type your text into the box.',
      'Read the character count at the top.',
      'Look down the list of common limits to see what is left, or how far over you are, for each one.',
      'For a limit of your own, type it into Your limit and watch the line under the count.',
    ],
    tips: [
      'One curly apostrophe or one emoji turns a text message into UCS-2, which fits 70 characters instead of 160. The page names the character that did it.',
      'Search engines cut titles and descriptions by pixel width, not by count. A description full of wide letters such as W and M is cut sooner.',
      'X counts every link as 23 characters, however long or short the address is.',
      'Writing an essay to a word limit instead? Use the Word Counter.',
    ],
    faqs: [
      {
        q: 'Do spaces count as characters?',
        a: 'On almost every platform, yes. X, Instagram, Bluesky, text messages and meta descriptions all count spaces. The "without spaces" figure is there for the few forms and assignments that leave them out.',
      },
      {
        q: 'Why does my X post say it is over 280 when this page says it fits?',
        a: 'X weights some characters. A link counts as 23 whatever its length, and most emoji and Chinese, Japanese or Korean characters count as 2. This page counts each character once, so a post with links or emoji can be closer to the X limit than the count here suggests.',
      },
      {
        q: 'Why did my text message turn into three messages?',
        a: 'A plain text message holds 160 characters from the GSM alphabet. One character outside that alphabet, such as an emoji or a curly apostrophe, switches the whole message to UCS-2, which holds 70. Past one message, each part loses a few characters to the header that joins the parts, so it is 153 per part in GSM and 67 in UCS-2.',
      },
      {
        q: 'What is the difference between characters and bytes?',
        a: 'A character is one letter, digit, space or symbol as you see it. A byte is a unit of storage. In UTF-8 a plain English letter takes 1 byte, an accented letter such as é takes 2, and an emoji takes 4 or more. A system that limits bytes will run out sooner than its character limit suggests.',
      },
    ],
  },
  article: {
    heading: 'A 168-character meta description, and why it is also two text messages',
    paragraphs: [
      'Load the example and the box holds a meta description for a travel page: "Plan a weekend in Lisbon on a budget", followed by a list of what the page covers. The count at the top reads 168 characters. Google shows roughly the first 150 to 160 characters of a description in its results, so the list of limits marks Meta description as 8 over. Those 8 characters fall at the end of the sentence, in the part about bakeries, and the result page would show it cut off with an ellipsis.',
      'The fix is to cut from the middle, not the end. "Plan a weekend in Lisbon on a budget: where to stay in Alfama, which trams to ride, free Sunday museums and the bakeries locals queue at." keeps every idea and fits. Google measures descriptions by pixel width rather than by count, so treat 160 as a guide. A line of narrow letters fits a few more characters, and a line of capitals fits fewer.',
      'The same 168 characters show something else in the text message section: 2 messages in GSM-7. One text message holds 160 characters. Past that, the phone splits the text into parts and spends a few characters of each part on a header that lets the receiving phone join them, so each part holds 153. That is why 168 characters cost two messages with 138 characters of room still left in the second. For a business sending thousands of reminders, trimming 8 characters halves the bill.',
      'Text messages have a second trap. The GSM alphabet covers English letters, digits, common punctuation and a set of accented letters such as é and ñ. It does not cover emoji, and it does not cover the curly apostrophe that phones and word processors put in "don’t". One such character switches the whole message to UCS-2, where one message holds 70 characters and each part of a longer one holds 67. When that happens, the page names the character, so you can replace a curly apostrophe with a straight one and get the full 160 back. A few GSM symbols, such as € and the curly brackets, cost two characters each, and the count includes that.',
      'Some limits on this page are approximate, and the page says so. X counts links as 23 and many emoji as 2, so its own counter is the final word on a post. Search engines cut by width, so the title and description limits are guides. Carriers handle long messages in slightly different ways, so the message count is what a standard phone would send, not a promise from your provider. Platform limits also change over time; the ones listed here were checked in December 2026. The character count itself is exact: it counts what you see, one per letter, space or emoji.',
    ],
  },
};

export default copy;
