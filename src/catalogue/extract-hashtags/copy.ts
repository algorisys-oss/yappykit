import type { ToolCopy } from '../types';

/** Extract Hashtags: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Extract Hashtags: List Every Hashtag Once, With Counts | YappyKit',
  seoDescription:
    'Paste a caption, a post or a page of comments and get every hashtag listed once, with how often it appears, ready to copy as one line or a column.',
  heroTitle: 'Extract Hashtags',
  heroNote:
    'Paste any text with hashtags in it. Each tag is listed once, with a count, as one line you can paste into a caption or a column for a spreadsheet.',
  content: {
    howItWorks: [
      'A hashtag here is a # followed by letters, digits or underscores, with at least one letter. Letters from any script count, so #café, #東京 and #москва are found whole.',
      'Hashtags are not case-sensitive on any of the big networks, so #Travel and #travel are one tag. The list keeps the spelling it saw first and counts every use.',
      'A # straight after a letter or a slash is left alone, because it belongs to something else: C#, a link such as page.html#top, or an HTML code such as &#39;.',
      'The search runs in your browser as you type. Nothing you paste is uploaded.',
    ],
    steps: [
      'Paste a caption, a post, or a list of comments into the box.',
      'Read the count, then pick the order: as they appear, or most used first.',
      'Pick One line to paste the tags into a post, or A column to paste them into a spreadsheet.',
      'Press Copy list, or download the list as a .txt file.',
    ],
    tips: [
      'Paste the captions of your last ten posts at once and sort by Most used first to see which tags you lean on.',
      'Run a competitor\'s public captions through it to see which tags they repeat.',
      'The column layout pastes one tag per row into Google Sheets or Excel.',
    ],
    faqs: [
      {
        q: 'Why is #2024 not in the list?',
        a: 'A tag made only of digits is not a hashtag on X, Instagram or most other networks; they do not turn it into a link. The tool skips it for the same reason. #best2024 has letters, so it is kept.',
      },
      {
        q: 'Why are #Travel and #travel listed once?',
        a: 'The networks treat them as the same tag: a search for either finds both. Listing them twice would make the list longer without adding anything. The count still includes every use.',
      },
      {
        q: 'Does it work with hashtags in other languages?',
        a: 'Yes. Any letter in Unicode counts, along with the accent marks that join some scripts\' letters, so Thai, Hindi, Arabic, Japanese and Cyrillic tags come out whole.',
      },
      {
        q: 'Is my text uploaded?',
        a: 'No. The search runs in your browser. The page takes up to 500,000 characters at a time so it stays quick; past that it tells you to split the text.',
      },
    ],
  },
  article: {
    heading: 'Auditing the hashtags in a month of captions',
    paragraphs: [
      'Most people who post often settle into a set of hashtags without ever writing the set down. The fastest way to see it is to collect a month of captions in one place and let a tool count them. That is what this page does: you paste text, and it lists each hashtag once with how many times it appears.',
      'Take two captions from a travel account. The first reads "Golden hour in Lisbon #travel #Lisbon #sunset." The second reads "Back to #Travel tomorrow #portugal". Pasted together, they give four hashtags, each listed once, with five uses in the text: #travel twice, and #Lisbon, #sunset and #portugal once each. #Travel and #travel are counted as one tag, because every network treats them as one. The list keeps the spelling it met first, so if you prefer #Travel, put that caption first or edit the list.',
      'The rules for what counts are the ones the networks share. A hashtag starts with # and runs until a space or a punctuation mark. It may hold letters from any script, digits and underscores, but it needs at least one letter: #2024 is not linked on X or Instagram, so it is skipped here too. A # glued to the end of a word, as in C# or page.html#top, is not a hashtag, and neither is the &#39; code that turns up in text copied from web pages. A full-width ＃, common in Japanese text, is accepted and written as an ordinary #.',
      'Once you have the list, the two layouts cover the usual next steps. One line, with tags separated by spaces, is ready to paste at the end of a caption. A column puts one tag on each line, which pastes into a spreadsheet as one tag per row, next to which you can track reach or saves from each platform\'s own statistics.',
      'There are limits. The tool reads text, so it cannot see tags that a network stores separately from the caption, such as the topic labels on Threads or the tags added in a first comment unless you paste that comment too. It does not check whether a tag is popular, banned or in use at all. It also follows the shared rules rather than any one network\'s quirks, so a tag one app would cut short, for example at an emoji in the middle, is cut at the same point here. Very long pastes, over 500,000 characters, are refused so the page stays responsive.',
    ],
  },
};

export default copy;
