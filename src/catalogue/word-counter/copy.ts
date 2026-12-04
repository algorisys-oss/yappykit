import type { ToolCopy } from '../types';

/** Word Counter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Word Counter: Count Words Against Your Word Limit | YappyKit',
  seoDescription:
    'Count the words in an essay, answer or article as you type, and set a minimum or maximum to see how many words you still need or have to cut. Nothing is uploaded.',
  heroTitle: 'Word Counter',
  heroNote:
    'Paste or type your text and the word count updates as you go. Set your word limit and the page tells you how many words to add or cut.',
  content: {
    howItWorks: [
      'A word here is a run of letters or digits. An apostrophe or a hyphen inside it keeps it whole, so "don\'t" and "phone-free" are one word each. A point or comma between digits does too, so "3.14" and "1,000" are one word.',
      'Punctuation on its own is not a word. A dash with spaces around it, a bullet or an ellipsis adds nothing to the count.',
      'The count runs in your browser on every keystroke. Your text is not sent anywhere.',
    ],
    steps: [
      'Paste your text into the box, or open a text file.',
      'Read the word count at the top. It changes as you type.',
      'Type your limit into At least, At most, or both.',
      'The line under the count says how many words you still need, how many you have to spare, or how many to cut.',
    ],
    tips: [
      'If you pasted the question along with your answer, delete the question before you trust the count. It counts too.',
      'A range such as 250 to 300 words is two numbers: put 250 in At least and 300 in At most.',
      'Reading time and speaking time are under the box, for a text that will be read aloud.',
      'Need the number of characters instead? The Character Counter checks posts, titles and text messages against their limits.',
    ],
    faqs: [
      {
        q: 'Why is my count different from Microsoft Word or Google Docs?',
        a: 'Word processors mostly count whatever sits between spaces. This page counts runs of letters and digits. So a web address such as example.com is one word there and two here, and a dash typed with spaces around it may count as a word there and does not count here. On ordinary prose the two counts are the same or within a word or two.',
      },
      {
        q: 'Do numbers count as words?',
        a: 'Yes. "212" is one word, and so are "3.14" and "1,000", because a point or comma between digits keeps a number whole. Most essay rules count numbers as words too.',
      },
      {
        q: 'Do hyphenated words count as one or two?',
        a: 'One. "Phone-free" and "well-known" are one word each here, as they are in Microsoft Word. If your teacher counts them as two, the difference is the number of hyphenated words in your text.',
      },
      {
        q: 'Is my essay uploaded anywhere?',
        a: 'No. The counting runs in this page, in your browser. The text never leaves your device, and closing the tab discards it.',
      },
    ],
  },
  article: {
    heading: 'Counting a 100-word answer, and the 7 words you did not write',
    paragraphs: [
      'Application forms and exam papers love a hard word limit, and they rarely say how they count. Here is a real case. A student answers "Describe a time you changed your mind" in at most 100 words. They paste the draft into the box with the example button and the page shows 92 words. Set At most to 100 and the line under the count reads "Within the limit, with 8 words to spare." That looks comfortable, but the first line of the box is the question itself, and it is 7 words long.',
      'Delete the question and the count drops to 85, with 15 words to spare. That difference matters in both directions. A student who trusts the first number may cut 7 good words they did not need to cut. A student near the limit may submit 103 words thinking they sent 96. The rule is simple: count only what you will submit. Headings, the question, your name and a reference list all add words, so take out whatever the form does not count.',
      'Now look at how the answer itself was counted. "212 students" is two words: the number counts. "Phone-free" is one word, because a hyphen inside a word keeps it whole. "I" is a word, and so is "a". Most forms count the same way, and Microsoft Word agrees on every one of these. Where counters disagree is on things a form rarely contains: web addresses, file names, and dashes typed with spaces. "See example.com" is three words here and two in Word, so an answer full of links can differ by a few words between the two.',
      'The secondary numbers under the box earn their place for this kind of writing. With the question deleted, the answer is 7 sentences in 2 paragraphs, about 12 words a sentence, which reads easily. The reading time, 23 seconds for the whole box as pasted, uses 238 words a minute, the average silent reading speed for adult non-fiction in a large 2019 review by Marc Brysbaert. The speaking time uses 150 words a minute, a comfortable pace for reading aloud. If the answer is for a recorded video rather than a form, that second number is the one to watch.',
      'This counter has honest limits. It counts what is in the box, so it cannot know which parts your form excludes, such as titles or citations. Chinese, Japanese and Thai are written without spaces between words, and a run of their characters counts here as one word, so do not use this page to count those languages. Finally, when a form gives a limit and also counts with its own tool, the form\'s tool is the one that decides. Check its count once before you submit, and if it differs from this page, the cause is usually a link, a dash or a pasted heading.',
    ],
  },
};

export default copy;
