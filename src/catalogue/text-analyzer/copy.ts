import type { ToolCopy } from '../types';

/** Text Analyzer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Text Analyzer: Word Stats, Top Words and LIX Readability | YappyKit',
  seoDescription:
    'Analyze any text: every count, average sentence and word length, the most used words, and a LIX readability score that counts instead of guessing syllables.',
  heroTitle: 'Text Analyzer',
  heroNote:
    'Paste a text to see all of it at once: the counts, the averages behind how hard it is to read, and the words it uses most.',
  content: {
    howItWorks: [
      'The counts are the same ones the word, character, sentence and paragraph counters use, all in one place, with reading and speaking time.',
      'The averages are plain divisions you can check: words per sentence, letters per word, words per paragraph, the share of words over six letters, and the share of words that are different.',
      'LIX, the readability score, adds the average words per sentence to the percentage of words over six letters. Both parts are counted exactly, which is why it is the one score shown here.',
    ],
    steps: [
      'Paste or type your text into the box.',
      'Read the word count and the LIX score at the top.',
      'Look at the averages to see what drives the score: long sentences, long words, or both.',
      'Check the most used words. Turn off "Leave out words like the and and" to see every word.',
    ],
    tips: [
      'To compare two drafts, analyze each one in turn and note the LIX and words per sentence. Both should fall as a draft gets plainer.',
      'A word you did not mean to repeat often shows up in the top three. Readers notice it before you do.',
      'Compare the share of different words only between texts of similar length. It falls as any text gets longer.',
      'For the long sentences themselves, listed one by one, use the Sentence Counter.',
    ],
    faqs: [
      {
        q: 'Why LIX and not a Flesch reading score?',
        a: 'Flesch scores need the number of syllables in every word, and English syllables cannot be counted reliably by rule: "fire", "cafe" and "naive" trip up every simple method. Online Flesch scores therefore stack a formula on top of a guess. LIX needs only words, sentences and long words, which can all be counted exactly.',
      },
      {
        q: 'What is a good LIX score?',
        a: 'Lower is easier. Under 30 is very easy, as in books for children. 30 to 40 is easy, 40 to 50 is typical of newspapers, 50 to 60 is hard, and over 60 is dense technical, legal or academic writing. For text meant for the general public, aim for under 40.',
      },
      {
        q: 'Why are "refund" and "refunds" listed separately?',
        a: 'The word list counts each spelling as it appears and does not reduce words to a common root. Doing that properly needs a dictionary for each language, and a rough rule would merge words that only look alike.',
      },
      {
        q: 'Is my text sent anywhere?',
        a: 'No. Every figure is worked out in your browser, and the text stays on your device.',
      },
    ],
  },
  article: {
    heading: 'The same refund change written twice: LIX 14 and LIX 87',
    paragraphs: [
      'The example holds two paragraphs that say the same thing. The first is plain: "We changed how refunds work. You now get your money back in three days, not ten." and three more short sentences. The second says it the way a press release might: "In order to facilitate an improved customer experience, our organisation has implemented a comprehensive restructuring of the refund authorisation methodology", and so on. Together they make 80 words, 6 sentences and a LIX of 38, which the page calls easy. That number describes neither paragraph, and analyzing them one at a time shows why.',
      'Paste only the first paragraph. It has 46 words in 5 sentences, so 9.2 words per sentence. Only 2 of its words are over six letters, which is 4.3 percent. LIX adds the two: 9.2 plus 4.3 gives 14, very easy. Now paste only the second. It is 34 words in a single sentence, so 34 words per sentence, and 18 of those words are over six letters, 52.9 percent. LIX gives 34 plus 52.9, which rounds to 87, far beyond the line for dense legal writing. Same facts, same reader, and a score six times higher.',
      'The averages show where the difference comes from, which is more useful than the score alone. The plain paragraph averages 3.7 letters per word; the padded one averages 7.2. Words like "facilitate", "methodology" and "reimbursement" are long, and a reader slows down on each one. The padded paragraph is also one sentence, so the reader holds 34 words in mind before reaching the full stop. To bring a LIX down, shorten sentences first, since that is usually easiest, and then swap long words for short ones where a short one exists: "help" for "facilitate", "way" for "methodology".',
      'The most used words tell their own story. With common words left out, "refund" leads with 3, and "days", "order" and "three" follow with 2. "Order" appears twice for two different reasons: once as "your order" and once in the filler phrase "in order to". A top word you did not choose on purpose is often a phrase like that, and it is quicker to spot in a ranked list than in the text. The share of different words, 78 percent here, is high because the text is short. A longer text reuses more words, so that figure is for comparing texts of similar length.',
      'Every number here is a count or an average, and none of them knows what the text means. LIX was designed for Swedish in the 1960s by Carl-Hugo Björnsson. It is widely used for other languages, but it counts long words, not hard ones: "yesterday" counts as long and "ought" does not. A text of a few sentences gives an unstable score, because one long sentence moves the average a lot. The word list does not merge "refund" and "refunds". Use the figures to compare drafts of the same text and to find what to fix, not as a grade.',
    ],
  },
};

export default copy;
