import type { ToolCopy } from '../types';

/** Paragraph Counter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Paragraph Counter: Count Paragraphs and Their Length | YappyKit',
  seoDescription:
    'Count the paragraphs in a letter, essay or article, see how many words and sentences each one has, and spot the paragraph that is doing too much.',
  heroTitle: 'Paragraph Counter',
  heroNote:
    'Paste your text to count its paragraphs. Each paragraph is listed with its words and sentences, so the one that runs long stands out.',
  content: {
    howItWorks: [
      'By default a new paragraph starts after a blank line. That is how paragraphs are separated in Markdown, in most plain text, and in text typed into a web form.',
      'Text copied from Word, Google Docs or an email often has a single line break between paragraphs and no blank line. Choose Every line break and each line counts as a paragraph.',
      'A line with only spaces on it counts as blank. Each paragraph is listed with its word and sentence count and a bar for its length, the longest one in full.',
    ],
    steps: [
      'Paste or type your text into the box.',
      'Read the paragraph count at the top.',
      'If the count is 1 and your text has several lines, switch to Every line break.',
      'Scan the list under the box for the paragraph with the longest bar, and decide whether to split it.',
    ],
    tips: [
      'A cover letter usually reads best in three to five short paragraphs. One paragraph much longer than the rest is the one a reader skims.',
      'A phone line holds fewer words than a desktop line, so the same paragraph looks about twice as tall on a phone. Short paragraphs keep that in check.',
      'A paragraph with one sentence is fine for emphasis. A whole page of them reads like a list.',
      'For the sentences inside a paragraph, the Sentence Counter lists every sentence over the length you choose.',
    ],
    faqs: [
      {
        q: 'Why does the page say my text is one paragraph?',
        a: 'Your paragraphs are probably separated by single line breaks, with no blank line between them. That is common in text copied from a word processor or an email. Choose Every line break and each line will count as its own paragraph.',
      },
      {
        q: 'How many sentences should a paragraph have?',
        a: 'There is no fixed number. School essays often teach three to five, but the real test is one idea per paragraph. If a paragraph covers two things, such as what you did and where you studied, it usually reads better as two.',
      },
      {
        q: 'Does a heading count as a paragraph?',
        a: 'Yes, if it sits on its own between blank lines. A heading is a block of text like any other here. Leave headings out of the box if you want to count only body paragraphs.',
      },
      {
        q: 'Is my text uploaded?',
        a: 'No. The paragraphs are counted in your browser, and the text stays on your device.',
      },
    ],
  },
  article: {
    heading: 'Five paragraphs in a cover letter, and the one that does the work of two',
    paragraphs: [
      'The example is a short cover letter for a junior data analyst job. Load it and the count reads 5 paragraphs: the greeting, one line saying which role this is, a long middle paragraph, one line asking for an interview, and the sign-off. The sign-off is "Yours sincerely," and the writer\'s name on the next line. With no blank line between them, they count as one paragraph of 4 words, which is how a reader sees them too.',
      'The list under the box tells the real story. Paragraphs 1, 2, 4 and 5 have 3, 14, 10 and 4 words. Paragraph 3 has 76 words in 4 sentences, and its bar runs the full width while the others barely start. The average is 21.4 words per paragraph, which says nothing useful here: four short paragraphs and one long one average out to a number that matches none of them. The list is the point of this page, because it shows where the length sits.',
      'Reading paragraph 3 with that in mind, it covers two separate things. The first three sentences are about the current job: rebuilding a weekly sales report in SQL, cutting it from a day to an hour, training store managers and setting up an alert. The last sentence is about the writer\'s degree and a final project. A recruiter who skims reads the first line of each paragraph, so the degree is effectively hidden. Splitting at "Before that" gives two paragraphs of 61 and 15 words, and the degree gets a first line of its own. The letter becomes 6 paragraphs, and none of them carries two ideas.',
      'Switch the setting to Every line break and the same letter counts 6 paragraphs, because the name below "Yours sincerely," is now its own paragraph. That is the right setting for a different kind of text. Text copied out of Word, Google Docs or most email apps often arrives with one line break per paragraph and no blank lines, and by the blank-line rule all of it is one paragraph. When that happens, the page notices that a single paragraph has several lines and suggests the switch.',
      'Counting paragraphs has limits worth knowing. The page cannot see formatting, only line breaks, so a document whose paragraphs are separated by spacing rather than blank lines needs the line-break setting. In that setting, every line of a poem, an address or a list is a paragraph, which is correct for counting lines but not for judging prose. A heading counts like any other paragraph. The sentence count inside each paragraph uses the same rules as the Sentence Counter, so a heading without a full stop is joined to the sentence after it.',
    ],
  },
};

export default copy;
