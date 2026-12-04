import type { ToolCopy } from '../types';

/** Duplicate Word Finder: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Duplicate Word Finder: Catch "the the" and Overused Words | YappyKit',
  seoDescription:
    'Find words typed twice in a row, such as "the the", with the line each one is on, and see which words you use most. Paste a draft; nothing is uploaded.',
  heroTitle: 'Duplicate Word Finder',
  heroNote:
    'Paste a draft. Words typed twice in a row are listed with their line number, and the words you lean on most are ranked below.',
  content: {
    howItWorks: [
      'A doubled word is the same word twice with only spaces or a line break between them. "the the" counts, and so does "the" at the end of one line and "The" at the start of the next, which is where the eye misses it most often.',
      'Punctuation between the two words means the repeat was probably on purpose, so "No, no" and "Bye. Bye" are not listed. Case is ignored, so "That that" is found.',
      'The second list ranks the words used more than once, most used first, up to 20. By default it leaves out about eighty short common words such as "the", "and" and "of", which top every list and say nothing about your writing.',
    ],
    steps: [
      'Paste your text into the box.',
      'Read the doubled words list. Each row gives the line number and the pair as written.',
      'Fix each one in your own document, using the line number to find it.',
      'Look at the most repeated words, and untick the box if you want common words counted too.',
    ],
    tips: [
      'Some doubles are correct English: "had had" and "that that" can both be right. Read the sentence before you delete one.',
      'A word you did not expect near the top of the ranking is usually a habit, such as "really" or "basically". Search for it and cut some.',
      'Paste one chapter or section at a time: the line numbers are easier to follow in a shorter text.',
    ],
    faqs: [
      {
        q: 'Why is "No, no" not listed?',
        a: 'A comma, full stop or other mark between the two words usually means the writer repeated the word on purpose. Only pairs separated by nothing but spaces or a line break are listed, because those are almost always typing slips.',
      },
      {
        q: 'Which words count as common?',
        a: 'About eighty short English words such as "a", "the", "and", "of", "is", "it" and "you". They are left out of the ranking only. A doubled "the the" is always listed.',
      },
      {
        q: 'Does it fix the text for me?',
        a: 'No. Some doubles are correct, so a tool that removed them all would sometimes break a sentence. The line numbers tell you where to look, and you decide.',
      },
      {
        q: 'Is my text uploaded?',
        a: 'No. The check runs in your browser, in a background worker. Nothing is sent anywhere.',
      },
    ],
  },
  article: {
    heading: 'Why "the the" survives proofreading, and how to catch it',
    paragraphs: [
      'A doubled word is one of the most common typing slips, and one of the hardest to see. When you read, your eyes jump ahead and your brain fills in what it expects, so a second "the" simply disappears. It is worse when the pair is split across a line: "the" ends one line, "the" starts the next, and neither line looks wrong on its own. A spell checker may miss it too, because both words are spelled correctly.',
      'Here is a short example. Paste "I saw the the report. The report was late." and the tool says "1 doubled word in 9 words", with a row for Line 1 showing "the the". The "The" at the start of the second sentence is not listed, because a full stop sits between it and the word before. Below, the most repeated words list shows "report", used twice. "The" is used three times but is left out of the ranking, because it is one of the common words.',
      'The ranking is the second half of the job. Every writer has a few words they reach for without noticing, such as "really", "actually" or a pet adjective. Seeing a word listed nine times in a 600-word piece is often enough to make you cut half of them. Untick "Leave out common words" when you want the full picture, for example to compare how often two drafts use "we" and "you".',
      'Some doubles are correct, and the tool cannot tell. "She had had enough" and "He said that that was fine" are both good English, and "bye bye" or "very very" may be a choice of style. That is why the tool lists what it finds and leaves the fixing to you, with a line number for each so you can go straight to it.',
      'There are other limits. The check works on words and spaces, so it does not see a doubled phrase such as "at the end at the end"; the Repeated Phrase Finder does. It treats "the" and "The" as one word, which is what you want for slips but not for names. The common words list is English, so with text in another language the ranking includes that language\'s small words. And very long texts, above 2,000,000 characters, are refused so the page stays responsive.',
    ],
  },
};

export default copy;
