import type { ToolCopy } from '../types';

/** CAGR Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'CAGR Calculator: Compound Annual Growth Rate | YappyKit',
  seoDescription:
    'Work out the compound annual growth rate between a starting value and an ending value over any number of years, with the steady year-by-year path. Runs in your browser.',
  heroTitle: 'CAGR Calculator',
  heroNote:
    'Enter a starting value, an ending value and the years between them. You get the compound annual growth rate, the total growth, and the steady path that links the two.',
  content: {
    howItWorks: [
      'CAGR is the one yearly rate that, compounded every year, turns the starting value into the ending value. The formula is (end / start)^(1 / years) − 1.',
      'An investment that grows from 10,000 to 20,000 in 5 years has a CAGR of 14.87%. Grow 10,000 by 14.87% a year for 5 years and you land on 20,000.',
      'The page also shows the simple yearly average, total growth divided by years. It is always higher than CAGR for a gain, because it ignores that each year grows on the last. Everything runs on this page, so your figures stay on your device.',
    ],
    steps: [
      'Enter the starting value.',
      'Enter the ending value.',
      'Enter the number of years between them. Use decimals for part years: 18 months is 1.5.',
      'Read the CAGR, the total growth and the year-by-year path.',
    ],
    tips: [
      'Add any dividends or payouts to the ending value if you want a total return, not just price growth.',
      'CAGR only uses the first and last values. Money added or taken out in between distorts it.',
      'To compare two investments held for different lengths of time, compare their CAGRs, not their total growth.',
    ],
    faqs: [
      {
        q: 'What is a good CAGR?',
        a: 'It depends on what you compare it with. A useful check is the CAGR of a broad index fund over the same years, or the inflation rate. A CAGR below inflation means the money lost buying power.',
      },
      {
        q: 'Can CAGR be negative?',
        a: 'Yes. If the ending value is below the starting value, the CAGR is negative. A fall from 100 to 75 over 2 years is a CAGR of −13.4% a year.',
      },
      {
        q: 'How is CAGR different from the average return?',
        a: 'The average return adds up each year\'s return and divides by the number of years. CAGR compounds. A gain of 50% followed by a loss of 50% averages 0%, but 100 becomes 75, which is a CAGR of −13.4%.',
      },
      {
        q: 'Does CAGR handle regular deposits?',
        a: 'No. CAGR assumes one sum at the start and nothing added or taken out. For monthly deposits, use the SIP or compound interest calculator.',
      },
    ],
  },
  article: {
    heading: 'What CAGR tells you, and the three things it hides',
    paragraphs: [
      'A friend says his shares went from 50,000 to 80,000 in four years. That is a 60% gain. It sounds like 15% a year, but it is not. Each year\'s growth builds on the year before, so a smaller yearly rate is enough. Enter 50,000, 80,000 and 4 years, and the calculator gives a CAGR of 12.47%. Grow 50,000 by 12.47% a year for four years and you reach 80,000.',
      'That is the main use of CAGR. It turns growth over any span of time into one yearly figure. A yearly figure can be compared with other yearly figures: a bank\'s interest rate, the inflation rate, or another investment held for a different number of years. A 60% gain over four years and a 40% gain over three years are hard to compare. Their CAGRs, 12.47% and 11.87%, are easy to compare.',
      'The first thing CAGR hides is the path. It only looks at the first and the last value. The table on this page shows a smooth climb, but the real value may have dropped by a third in year two and recovered later. Two investments with the same CAGR can feel very different to hold. If the ups and downs matter to you, look at the yearly values too.',
      'The second thing it hides is what a plain average gets wrong. Suppose a fund gains 50% in one year and loses 50% the next. The average of the two returns is 0%. But 100 becomes 150, then 75. The CAGR is −13.4% a year, and that is the figure that matches the money. The page shows the simple yearly average beside CAGR so you can see the gap.',
      'The third thing it hides is cash flow. CAGR assumes one sum goes in at the start and nothing is added or taken out. If you added money along the way, the ending value includes your own deposits, and the CAGR will look better than the investment really did. For a plan of regular deposits, a SIP or compound interest calculator fits better.',
      'This calculator has limits. It needs a starting value above zero, because growth from nothing has no rate. It does not account for tax, fees or inflation unless you take them out of the values yourself. It treats every year as the same length, and part years as fractions. Use it to compare growth rates, not to predict them.',
    ],
  },
};

export default copy;
