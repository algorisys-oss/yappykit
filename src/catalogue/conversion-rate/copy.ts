import type { ToolCopy } from '../types';

/** Conversion Rate Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Conversion Rate Calculator: Visitors to Sales | YappyKit',
  seoDescription:
    'Work out conversion rate from conversions and visitors, the conversions to expect from your traffic, or the visitors you need for a sales goal. In your browser.',
  heroTitle: 'Conversion Rate Calculator',
  heroNote:
    'Pick the number you are missing: the conversion rate, the conversions to expect, or the visitors you need. Fill in the other two and the answer updates as you type.',
  content: {
    howItWorks: [
      'Conversion rate is conversions divided by visitors, times 100. 45 sales from 1,800 visitors is a conversion rate of 2.5%.',
      'A conversion is whatever you count as the goal: a sale, a sign-up, a booked call, a download. Visitors can be users or sessions, as long as you use the same one every time.',
      'Run it backwards to plan: conversions are visitors times the rate, and visitors are conversions divided by the rate. Solved counts are rounded to whole numbers. Nothing you type leaves your device.',
    ],
    steps: [
      'Under "Work out", choose Rate, Conversions or Visitors.',
      'Fill in the two numbers you know, for the same dates and the same source.',
      'Type the conversion rate as a percent, such as 3 for 3%.',
      'Read the answer, and press Copy to copy it.',
    ],
    tips: [
      'Small samples swing a lot. Three sales from 100 visitors is 3%, and one more sale makes it 4%.',
      'Work out the rate per source. Email, search and social visitors rarely convert at the same rate, and the average hides that.',
      'To find what each sale costs in ads, divide your cost per click by the conversion rate as a decimal.',
    ],
    faqs: [
      {
        q: 'How do I calculate conversion rate?',
        a: 'Divide conversions by visitors and multiply by 100. 60 sign-ups from 2,400 visitors is 60 / 2,400 × 100 = 2.5%.',
      },
      {
        q: 'How many visitors do I need for 100 sales?',
        a: 'Divide the sales goal by the conversion rate as a decimal. At 2%, 100 / 0.02 = 5,000 visitors. Choose "Visitors" under "Work out" and the page does it for you.',
      },
      {
        q: 'Should I use users or sessions?',
        a: 'Either, but say which and do not mix them. Google Analytics 4 reports both a user conversion rate and a session conversion rate, and it now calls conversions "key events". The session rate is lower when people visit several times before they buy.',
      },
      {
        q: 'Can the conversion rate be over 100%?',
        a: 'Only when one visitor can convert more than once, such as two orders in one visit, and you count every order. If that is not your case, the two numbers come from different reports. The page shows a note when it happens.',
      },
    ],
  },
  article: {
    heading: 'Conversion rate by hand, and planning a goal from it',
    paragraphs: [
      'Conversion rate is the share of visitors who did the thing you wanted. The formula is conversions / visitors × 100. A shop that had 1,800 visitors and 45 orders last month converted at 45 / 1,800 × 100 = 2.5%. The same sum works for newsletter sign-ups, demo requests or app installs, as long as the goal is defined once and counted the same way.',
      'Its best use is planning. Say the shop wants 120 orders next month and expects to keep converting at 2.5%. It needs 120 / 0.025 = 4,800 visitors. If it can only bring 3,000 visitors, it can expect 3,000 × 0.025 = 75 orders. Choose "Visitors" or "Conversions" above and the page runs those sums. To close the gap, the shop either buys 1,800 more visitors or lifts the rate to 4%.',
      'Conversion rate also turns ad prices into the price of a result. If a click costs 0.80 and 2.5% of clicks buy, each order costs 0.80 / 0.025 = 32 in ads. That figure, often called cost per acquisition, is what decides whether a campaign pays. A cheaper click that converts at 1% costs 0.50 / 0.01 = 50 an order, which is worse.',
      'Be careful with small numbers. With 200 visitors, one extra sale moves the rate by half a point. Before you decide that a new page converts better, collect enough visits for the difference to be larger than that kind of chance swing. Also keep the base steady: a rate per session is lower than a rate per user when people come back before they buy.',
      'The limits are plain. The calculator does one division on the numbers you give it. It cannot test whether a change in rate is real or chance, and it does not know where the visitors came from. Solved counts are rounded averages. A forecast from last month\'s rate assumes next month\'s visitors behave the same way, which seasons and offers often change.',
    ],
  },
};

export default copy;
