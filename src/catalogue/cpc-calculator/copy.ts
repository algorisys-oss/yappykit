import type { ToolCopy } from '../types';

/** CPC Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'CPC Calculator: Cost per Click, Budget and Clicks | YappyKit',
  seoDescription:
    'Work out cost per click from ad spend and clicks, the budget a number of clicks needs, or the clicks a budget buys. Runs in your browser; nothing is uploaded.',
  heroTitle: 'CPC Calculator',
  heroNote:
    'Pick the number you are missing: the cost per click, the budget for a number of clicks, or the clicks a budget buys. Fill in the other two and the answer updates as you type.',
  content: {
    howItWorks: [
      'Cost per click is ad spend divided by clicks. 500 spent for 400 clicks is 1.25 a click.',
      'The same line works in the other two directions. Budget is CPC times clicks, and clicks are budget divided by CPC. Choose what to work out and the page hides that field.',
      'A solved number of clicks is an average, so it is rounded to a whole click and the exact figure is shown beside it. The sums run on this page; nothing you type leaves your device.',
    ],
    steps: [
      'Under "Work out", choose CPC, Budget or Clicks.',
      'Fill in the two numbers you know, taken from the same report and the same dates.',
      'Pick your currency if the guess from your browser is wrong.',
      'Read the answer, and press Copy to copy it.',
    ],
    tips: [
      'Your platform\'s "average CPC" is this same sum over the dates you chose. Use it to check your numbers.',
      'To plan a budget, start from the clicks you need. If 2% of visitors buy and you want 20 sales, you need about 1,000 clicks.',
      'A low CPC is only good if the clicks convert. Compare cost per sale too, with the Conversion Rate Calculator.',
    ],
    faqs: [
      {
        q: 'How do I calculate cost per click?',
        a: 'Divide what you spent on the ads by the clicks they got. 750 spent for 600 clicks is 750 / 600 = 1.25 per click. Take both numbers from the same campaign and the same dates.',
      },
      {
        q: 'Why is my CPC lower than my bid?',
        a: 'In Google Ads and most other search auctions, the maximum CPC you bid is a ceiling, not the price. The platform often charges less, based on what the advertiser below you was willing to pay and the quality of the ads. The average CPC you see is what you really paid.',
      },
      {
        q: 'How many clicks will my budget get?',
        a: 'Divide the budget by the cost per click you expect. 300 at an average of 1.50 a click buys about 200 clicks. Real prices change with every auction, so treat the answer as a planning figure.',
      },
      {
        q: 'Is CPC the same as CPM?',
        a: 'No. CPC is the price of one click. CPM is the price of 1,000 impressions, whether anyone clicks or not. The CPM Calculator works out that one.',
      },
    ],
  },
  article: {
    heading: 'Cost per click by hand, and what it does not tell you',
    paragraphs: [
      'Cost per click, or CPC, is the plainest number in paid advertising. It is what the ads cost divided by the clicks they brought. If a campaign spent 500 and got 400 clicks, the CPC is 500 / 400 = 1.25. The calculator above does exactly that sum, and it can also run it backwards, which is often the more useful question when you plan.',
      'Planning starts from the clicks you need. Say a shop expects 2.5% of visitors to buy and wants 40 sales a month. It needs 40 / 0.025 = 1,600 clicks. At an average CPC of 0.80, that is a budget of 1,600 × 0.80 = 1,280. Put 1,600 clicks and 0.80 into "Budget" and the page gives the same 1,280. Turn it round with "Clicks": a budget of 1,000 at 0.80 a click buys 1,250 clicks, or about 31 sales at the same conversion rate.',
      'The CPC a platform reports is an average. In a search auction each click has its own price, set by the bids and ad quality of the other advertisers at that moment. Your maximum bid is a ceiling. Some clicks cost close to it and some cost far less, and the average sits between them. That is why a forecast from an average CPC is a range in practice, not a promise.',
      'A cheap click is not always a good click. Two campaigns with CPCs of 0.50 and 1.50 can earn the same profit if the dearer clicks convert three times as often. The figure that settles it is cost per sale, which is CPC divided by the conversion rate. At 1.25 a click and a 2.5% conversion rate, each sale costs 1.25 / 0.025 = 50 in ads.',
      'The limits are plain. The calculator does one division, on the numbers you give it. It does not know your market, your bid strategy or how prices move through the day. Solved click counts are averages and are rounded to a whole click. Fees, tax and agency costs are not included unless you add them to the spend yourself.',
    ],
  },
};

export default copy;
