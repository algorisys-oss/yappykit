import type { ToolCopy } from '../types';

/** SIP Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'SIP Calculator: Future Value of a Monthly Investment | YappyKit',
  seoDescription:
    'Estimate what a SIP (systematic investment plan) of a fixed monthly amount could grow to at an expected yearly return, with the total invested, the gain and a year-by-year table.',
  heroTitle: 'SIP Calculator',
  heroNote:
    'Enter how much you invest each month, the yearly return you expect and for how many years. You see the expected value, how much of it you put in, and the gain, year by year.',
  content: {
    howItWorks: [
      'A SIP invests the same amount every month. Each instalment then grows for the months left until the end.',
      'The calculator uses the convention most mutual fund SIP calculators use: each instalment is invested at the start of its month, and the yearly return is divided by 12 for a monthly rate. The formula is M × ((1 + i)^n − 1) / i × (1 + i).',
      'At 5,000 a month for 10 years at 12%, you invest 600,000 and the expected value is 1,161,695.38. The gain is 561,695.38. All the maths runs on this page; nothing you enter is sent anywhere.',
    ],
    steps: [
      'Enter the amount you invest each month.',
      'Enter the yearly return you expect, in percent.',
      'Enter the number of years.',
      'Read the expected value, the total invested and the gain, then the year-by-year table.',
    ],
    tips: [
      'Try a lower return as well as the one you hope for. The gap between 8% and 12% over 20 years is large.',
      'Time matters more than it looks. Doubling the years from 10 to 20 at 12% more than quadruples the value, while the amount invested only doubles.',
      'Pick the currency you invest in. It only changes how amounts are shown, so Indian rupees group in lakhs and crores.',
    ],
    faqs: [
      {
        q: 'Is the SIP return guaranteed?',
        a: 'No. Funds that invest in shares or bonds go up and down. The calculator assumes the same return every month, which no real fund delivers. Treat the result as one possible outcome, not a promise.',
      },
      {
        q: 'Why is the result higher than other calculators I tried?',
        a: 'Some calculators assume each instalment is invested at the end of the month. This one assumes the start, as most fund house calculators do, so each instalment grows one month longer. At 1,000 a month for a year at 12%, that is 12,809.33 here against 12,682.50 at month end.',
      },
      {
        q: 'Does it include tax, exit loads or fees?',
        a: 'No. The expected value is before capital gains tax, exit loads and the fund\'s expense ratio. If you know the expense ratio, take it off the expected return to get a closer figure.',
      },
      {
        q: 'Can I add a yearly step-up?',
        a: 'Not on this page. It uses one fixed monthly amount for the whole period.',
      },
    ],
  },
  article: {
    heading: 'What a monthly SIP can add up to, and why time does most of the work',
    paragraphs: [
      'A systematic investment plan, or SIP, is a standing order into a fund. The same amount goes in every month, whatever the market is doing. Say you invest 5,000 a month for 10 years and the fund returns 12% a year. You put in 600,000. The calculator puts the expected value at 1,161,695.38, so more than 560,000 of it is growth.',
      'Now keep going for 20 years instead of 10. You invest twice as much, 1,200,000. But the expected value at 12% is about 4,995,740, more than four times the 10-year figure. The early instalments have twice as long to compound. The year-by-year table makes this clear: the value grows slowly at first, and faster in the later years.',
      'The return you enter matters as much as the time. The same 5,000 a month for 10 years at 10% instead of 12% gives about 1,032,760, around 129,000 less. Small differences in the yearly return, such as a fund\'s fees, add up over long periods. Try the calculator with a careful figure as well as a hopeful one.',
      'There is one detail about timing. Fund houses usually show SIP results as if each instalment were invested at the start of its month. That way, every instalment earns one extra month of growth compared with paying at the end of the month. This calculator follows that convention, so its figures match theirs. A calculator that pays at month end will show a slightly lower value, about 1,150,193 instead of 1,161,695 in the 10-year example.',
      'A real SIP does not grow in a straight line. Markets rise and fall, and one of the reasons people invest monthly is that each instalment buys at a different price. The calculator cannot model that. It assumes the same monthly return for every month, so the real value at any point can be well above or below the table.',
      'This calculator has limits. It does not include tax on gains, exit loads or fund fees. It does not handle a yearly step-up in the monthly amount, a lump sum at the start, or missed instalments. It is an illustration based on your expected return, not a forecast and not financial advice.',
    ],
  },
};

export default copy;
