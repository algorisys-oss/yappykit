import type { ToolCopy } from '../types';

/** Reading Time: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Reading Time Calculator: Reading and Speaking Time | YappyKit',
  seoDescription:
    'See how long a text takes to read silently and to say aloud, then enter your time slot to find out whether a speech, toast or script fits and how many words to cut.',
  heroTitle: 'Reading Time',
  heroNote:
    'Paste a text to see how long it takes to read, and how long it takes to say aloud. Give it your time slot and it tells you whether the text fits.',
  content: {
    howItWorks: [
      'Reading time uses 238 words a minute, the average silent reading speed for adults reading non-fiction in English, from a 2019 review of 190 studies by Marc Brysbaert.',
      'Speaking time uses the pace you choose: 120 words a minute for slow and clear, 150 for a comfortable pace, or 170 for brisk. Audiobooks and talks are usually read at about 150 to 160.',
      'With a time slot entered, the page works out how many words fit at your pace and compares that with your text, rounding down so the answer never overruns.',
    ],
    steps: [
      'Paste or type your text into the box.',
      'Read the reading time at the top, and the speaking time under it.',
      'Choose the speaking pace that matches how you talk on stage or on camera.',
      'Type your time slot in minutes. The page says how many words fit and whether to add or cut.',
    ],
    tips: [
      'Read the text aloud once with a timer. If you finish faster than the page says, choose a faster pace, and the slot check will follow your real speed.',
      'Leave room for pauses. Laughter, applause and a slide change are not words, but they take time.',
      'Nervous speakers speed up. If the slot is strict, plan at the slow pace.',
      'For the word count itself, with a minimum and maximum, use the Word Counter.',
    ],
    faqs: [
      {
        q: 'How many words is a 5 minute speech?',
        a: 'About 750 words at a comfortable 150 words a minute. At a slow and clear 120 it is 600, and at a brisk 170 it is 850. Type 5 into the time slot and choose your pace to see the figure for your own text.',
      },
      {
        q: 'Why 238 words a minute for reading?',
        a: 'It is the average silent reading speed for adults reading non-fiction in English, from a 2019 review of 190 studies by Marc Brysbaert. Older figures such as 250 or 300 words a minute came from smaller studies. Fiction is read a little faster, and dense technical text slower.',
      },
      {
        q: 'Can I change the reading speed?',
        a: 'The reading time uses the one researched average, so it is comparable between texts. The speaking time has three paces because people speak at very different speeds, and you can choose the one that matches you.',
      },
      {
        q: 'Is my script uploaded?',
        a: 'No. The words are counted in your browser and the text stays on your device.',
      },
    ],
  },
  article: {
    heading: 'Fitting a wedding toast into one minute, at the pace you will actually speak',
    paragraphs: [
      'The example is a short wedding toast from a best man. Load it and the reading time at the top is 31 seconds: that is how long a guest would take to read it silently, at the average of 238 words a minute. A toast is not read silently, so the line under it matters more. At a comfortable 150 words a minute, the 124 words take 50 seconds to say.',
      'Say the couple asked for one minute. Type 1 into the time slot and the page works out that one minute at 150 words a minute holds 150 words. The toast has 124, so it fits with 26 words to spare. That sounds safe, but most people giving a toast speak more slowly than they think, because they pause for laughs and look up from the page. Choose Slow and clear, 120 words a minute, and the same minute holds 120 words. Now the toast is 4 words over, and it would run to 1 minute 2 seconds. Cutting one phrase, such as "which is far healthier", brings it back inside.',
      'The pace you choose is the biggest decision on this page, more than the word count. The list under the box shows the same text at every pace: 1 minute 2 seconds at 120 words a minute, 50 seconds at 150, and 44 seconds at 170. That is a spread of 18 seconds on a text of 124 words, and the spread grows with length. A 10 minute talk planned at 150 words a minute and delivered at 120 runs 2 and a half minutes over. The honest way to pick a pace is to read the opening aloud with a timer once and choose the pace that matches.',
      'The reading time works the other way. It answers "how long will this take a reader", for a blog post, a newsletter or an email, and it uses one fixed rate so that a 4 minute article here is a 4 minute article everywhere. The rate, 238 words a minute, is the average from a 2019 review of 190 reading studies by Marc Brysbaert. Many sites use 200 or 265 instead, which is why the same post can show different reading times on different platforms.',
      'Both figures are averages, and the page cannot hear your delivery. It counts words, not pauses, so laughter, applause, a slide change or a held moment add time the count does not show. Numbers, dates and abbreviations are counted as one word each, although "2026" takes longer to say than "and". Text that is mostly code, formulas or tables is read much more slowly than prose. Use the slot check as a first answer, then read the text aloud once, the only measure of your own speed that is exact.',
    ],
  },
};

export default copy;
