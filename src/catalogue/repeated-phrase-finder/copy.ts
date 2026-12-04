import type { ToolCopy } from '../types';

/** Repeated Phrase Finder: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Repeated Phrase Finder: See Phrases You Overuse | YappyKit',
  seoDescription:
    'Paste a draft and see every phrase of two to eight words that you used more than once, with how many times, most used first. Nothing is uploaded.',
  heroTitle: 'Repeated Phrase Finder',
  heroNote:
    'Paste a draft. Every phrase you used more than once is listed with its count, so the ones you lean on stand out.',
  content: {
    howItWorks: [
      'The tool reads every run of words, from the shortest length you pick up to eight words, and counts how often each one appears. Phrases used at least twice are listed, most used first, then longest first.',
      'A phrase never runs across a full stop, question mark, comma, colon, semicolon, bracket or double quote mark, because words on either side of those do not belong together. Case is ignored, so "At the end" and "at the end" are one phrase.',
      'Phrases made only of small common words, such as "of the" or "it is", are left out, since every text is full of them. A short phrase that only ever appears inside a longer listed one is left out too: if "end of the day" is always part of "at the end of the day", only the longer one is shown.',
    ],
    steps: [
      'Paste your text into the box.',
      'Pick the shortest phrase you care about. 3 words is a good start; 2 words finds more, and noisier, results.',
      'Read the list from the top. The phrases you used most are first.',
      'Rewrite some of the repeats in your own document, then paste it again to check.',
    ],
    tips: [
      'Repetition is not always a fault. A defined term, a product name or a refrain in a speech should repeat. Look for the phrases you did not mean to repeat.',
      'For product descriptions, paste them all together. Phrases shared across many items show the template showing through.',
      'Only the 200 most used phrases are listed. Raise the shortest length if a long text gives too many.',
    ],
    faqs: [
      {
        q: 'Why is "of the" not listed when I used it twenty times?',
        a: 'A phrase made only of small common words such as "of", "the", "in" and "it" is part of how English works, not a habit worth fixing. Such phrases are skipped. A phrase that mixes them with other words, such as "at the end", is listed.',
      },
      {
        q: 'Why does a shorter phrase sometimes show up with a higher count?',
        a: 'Because it is also used on its own. In "At the end of the day we ship. At the end of the day, we rest. The end of the road.", "at the end of the day" appears twice, but "the end of the" appears three times, once outside the longer phrase, so both are listed.',
      },
      {
        q: 'Does it work in other languages?',
        a: 'It finds repeated phrases in any language written with spaces between words. The list of common words it skips is English, so in other languages some phrases of small words will be listed.',
      },
      {
        q: 'Is my text uploaded?',
        a: 'No. The scan runs in your browser, in a background worker. Nothing is sent anywhere.',
      },
    ],
  },
  article: {
    heading: 'Finding the phrase a draft leans on too often',
    paragraphs: [
      'Every writer has phrases they fall back on: "at the end of the day", "it is worth noting", "in order to". Once is fine. Six times in a 1,500-word article and readers start to hear it. The trouble is that the writer is the last person to notice, because the phrase feels natural. A count makes it visible.',
      'Here is a small example. Paste "At the end of the day we ship. At the end of the day, we rest. The end of the road." with the shortest phrase set to 3 words. The tool says "2 repeated phrases" and lists "the end of the", used 3 times, and "at the end of the day", used twice. The shorter phrase is listed separately because it also appears in "The end of the road", outside the longer one. Fragments such as "end of the day" are not listed, since they never appear outside "at the end of the day".',
      'The shortest length is the one setting that matters. At 2 words you see pairs such as "new app" or "share files", which is useful for product copy where the same pair turns up in every line. At 4 or 5 words you see only real stock phrases, and the list gets short and pointed. The longest phrase the tool looks for is 8 words; longer repeats show up as their 8-word pieces.',
      'Read the list with judgement. Some phrases should repeat: the name of your product, a defined term in a contract, or the refrain of a speech. What you are looking for is the phrase you did not choose, such as a filler you typed three times in one page. Change some of them, paste the text again, and watch the count drop.',
      'There are limits. The tool compares words exactly, so "in order to" and "so as to" are different phrases even though they do the same job. It does not see repeats that differ by one word, such as "a big problem" and "a huge problem". The list stops at the 200 most used phrases. Its list of small common words is English. And very long texts, above 2,000,000 characters, are refused, while a long text with many repeats can take a few seconds; past 10 seconds the scan is stopped and the page says so.',
    ],
  },
};

export default copy;
