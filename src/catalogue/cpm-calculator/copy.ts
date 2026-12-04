import type { ToolCopy } from '../types';

/** CPM Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'CPM Calculator: Cost per 1,000 Impressions | YappyKit',
  seoDescription:
    'Work out CPM from ad spend and impressions, the budget for a number of impressions, or the impressions a budget buys at a given CPM. Runs in your browser.',
  heroTitle: 'CPM Calculator',
  heroNote:
    'Pick the number you are missing: the CPM, the budget for a number of impressions, or the impressions a budget buys. Fill in the other two and the answer updates as you type.',
  content: {
    howItWorks: [
      'CPM is the cost of 1,000 impressions. It is ad spend divided by impressions, times 1,000. 250 spent for 50,000 impressions is a CPM of 5.',
      'The M is the Roman numeral for a thousand, from the Latin "mille". That is why it is per 1,000 impressions and not per one.',
      'The same sum runs backwards: budget is CPM times impressions divided by 1,000. A solved impression count is rounded to a whole number. Nothing you type leaves your device.',
    ],
    steps: [
      'Under "Work out", choose CPM, Budget or Impressions.',
      'Fill in the two numbers you know. Impressions can be typed with commas, such as 50,000.',
      'Pick your currency if the guess from your browser is wrong.',
      'Read the answer, and press Copy to copy it.',
    ],
    tips: [
      'To compare a CPM deal with a CPC deal, you need the click-through rate. CPC equals CPM divided by (10 × CTR in percent).',
      'Check what counts as an impression. Platforms differ on how much of the ad must be on screen, and for how long.',
      'Reach is not impressions. One person who sees an ad three times is three impressions.',
    ],
    faqs: [
      {
        q: 'How do I calculate CPM?',
        a: 'Divide the cost by the impressions and multiply by 1,000. 900 spent for 200,000 impressions is 900 / 200,000 × 1,000 = 4.50 per thousand.',
      },
      {
        q: 'How many impressions does my budget buy?',
        a: 'Divide the budget by the CPM and multiply by 1,000. 100 at a CPM of 8 buys 100 / 8 × 1,000 = 12,500 impressions.',
      },
      {
        q: 'What is the difference between CPM and CPC?',
        a: 'CPM prices views; CPC prices clicks. With CPM you pay for the ad being shown even if nobody clicks. With CPC you pay only when someone clicks. The CPC Calculator works out the second.',
      },
      {
        q: 'What is eCPM?',
        a: 'Effective CPM. It is the same sum applied after the fact to any kind of campaign, so a CPC campaign can be compared with a CPM one. Publishers also use it for what they earn per 1,000 impressions.',
      },
    ],
  },
  article: {
    heading: 'Cost per thousand impressions by hand, and turning it into clicks',
    paragraphs: [
      'CPM is how display, video and social ads are often priced. The advertiser pays for the ad being shown, counted in blocks of 1,000. The formula is cost / impressions × 1,000. A campaign that spent 250 for 50,000 impressions has a CPM of 250 / 50,000 × 1,000 = 5. That means each single impression cost half a cent, which is why the per-thousand unit exists: it gives numbers people can read.',
      'Run it backwards to plan. A brand that wants 400,000 impressions at a quoted CPM of 6.50 needs 400,000 × 6.50 / 1,000 = 2,600. With a fixed budget of 1,000 at the same CPM, it gets 1,000 / 6.50 × 1,000 = 153,846 impressions. The calculator rounds that to a whole impression and shows the exact figure beside it.',
      'CPM and CPC meet through the click-through rate. If 1% of impressions are clicked, 1,000 impressions bring 10 clicks, so a CPM of 5 works out at 5 / 10 = 0.50 a click. At a 0.2% CTR the same CPM costs 2.50 a click. That is the test to run before you accept a cheap CPM: a low price per view can still be a high price per visitor.',
      'Impressions are counted differently by different sellers. Some count an ad the moment it is served, and some only once part of it has been on screen for a moment, which is called a viewable impression. Two CPMs are only comparable when both count the same thing, so check the definition on each quote.',
      'The limits are plain. The calculator does one sum on the numbers you give it. It does not know how many real people saw the ad, how often each saw it, or whether they noticed it. Rounded impression counts are averages. Fees and tax are not included unless you add them to the spend yourself.',
    ],
  },
};

export default copy;
