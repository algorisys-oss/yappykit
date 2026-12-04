import type { ToolCopy } from '../types';

/** CTR Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'CTR Calculator: Click-Through Rate from Clicks | YappyKit',
  seoDescription:
    'Work out click-through rate from clicks and impressions, the clicks to expect at a given CTR, or the impressions you need for a number of clicks. In your browser.',
  heroTitle: 'CTR Calculator',
  heroNote:
    'Pick the number you are missing: the click-through rate, the clicks to expect, or the impressions you need. Fill in the other two and the answer updates as you type.',
  content: {
    howItWorks: [
      'Click-through rate is clicks divided by impressions, times 100. 150 clicks from 12,000 impressions is a CTR of 1.25%.',
      'It works the same for a search ad, a result in Google Search Console, an email link or a banner. Impressions are the times it was shown; clicks are the times someone followed it.',
      'Run it backwards to plan: clicks are impressions times CTR, and impressions are clicks divided by CTR. Solved counts are rounded to whole numbers. Nothing you type leaves your device.',
    ],
    steps: [
      'Under "Work out", choose CTR, Clicks or Impressions.',
      'Fill in the two numbers you know, from the same report and the same dates.',
      'Type the CTR as a percent, such as 2 for 2%.',
      'Read the answer, and press Copy to copy it.',
    ],
    tips: [
      'Compare CTRs only within one channel. A search ad and a display banner are not the same kind of click.',
      'In Search Console, CTR falls with position. A page at position 8 with a low CTR may need a better rank, not a better title.',
      'For email, say which CTR you mean: clicks over emails delivered, or clicks over emails opened. They differ a lot.',
    ],
    faqs: [
      {
        q: 'How do I calculate CTR?',
        a: 'Divide clicks by impressions and multiply by 100. 84 clicks from 4,200 impressions is 84 / 4,200 × 100 = 2%.',
      },
      {
        q: 'How many impressions do I need for 300 clicks?',
        a: 'Divide the clicks by the CTR as a decimal. At a 2% CTR, 300 / 0.02 = 15,000 impressions. Choose "Impressions" under "Work out" and the page does it for you.',
      },
      {
        q: 'What is a good CTR?',
        a: 'There is no single number. It depends on the channel, the position, the audience and the industry. Your own past CTR on the same channel is a better yardstick than any published average.',
      },
      {
        q: 'Can clicks be higher than impressions?',
        a: 'Sometimes, when a platform counts more than one click on a single impression, or when the two numbers come from different reports. The page shows a note when that happens, so you can check the source.',
      },
    ],
  },
  article: {
    heading: 'Click-through rate by hand, and using it to plan',
    paragraphs: [
      'Click-through rate, or CTR, is the share of people who clicked after seeing something. The formula is clicks / impressions × 100. If a search ad was shown 12,000 times and clicked 150 times, its CTR is 150 / 12,000 × 100 = 1.25%. The same sum gives the CTR of an email link, a banner, or a page in Google Search Console.',
      'Turned round, CTR is a planning tool. A campaign that needs 300 clicks and expects a 2% CTR needs 300 / 0.02 = 15,000 impressions. With 40,000 impressions booked at the same rate, it can expect 40,000 × 0.02 = 800 clicks. Choose "Clicks" or "Impressions" above and the page runs those two sums.',
      'CTR links the two prices of advertising. If you know the CPM and the CTR, the cost per click is CPM / (CTR × 10) when CTR is in percent. A CPM of 6 with a 1.5% CTR is 6 / 15 = 0.40 a click. A higher CTR lowers the price of each visitor even when the price of each view stays the same.',
      'Read a CTR in context. In search results the top positions draw most of the clicks, so a page that moves from position 6 to position 2 can see its CTR rise without any change to its title. In email, CTR may be counted against emails delivered or against emails opened, and the second is always the larger number. Name the base when you report it.',
      'The limits are plain. The calculator does one division on the numbers you give it. It cannot tell a real click from an accidental or automated one, and it does not know whether the visitor stayed. Solved counts are rounded averages. A high CTR with no sales behind it is a cue to look at the landing page, not a win.',
    ],
  },
};

export default copy;
