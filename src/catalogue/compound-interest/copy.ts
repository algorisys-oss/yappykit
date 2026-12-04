import type { ToolCopy } from '../types';

/** Compound Interest Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Compound Interest Calculator with Monthly Deposits | YappyKit',
  seoDescription:
    'See how savings grow with compound interest: starting amount, rate, years, how often interest is added and a monthly deposit. Year-by-year table. Runs in your browser.',
  heroTitle: 'Compound Interest Calculator',
  heroNote:
    'Enter a starting amount, a yearly rate and a number of years. Add a monthly deposit if you save as you go. The final balance and a year-by-year table update as you type.',
  content: {
    howItWorks: [
      'Compound interest is interest on interest. Each time interest is added, the next round is worked out on the bigger balance, so growth speeds up over time instead of staying flat.',
      'The calculator steps through the term one month at a time. It turns the yearly rate into the monthly rate that gives exactly the same result as compounding yearly, quarterly, monthly or daily, then adds that month’s interest and that month’s deposit.',
      'Deposits are counted at the end of each month. The table shows, for each year, what you put in, the interest earned and the balance at the end. The sums happen on this page; nothing you type leaves your device.',
    ],
    steps: [
      'Enter the starting amount. It can be zero if you only make monthly deposits.',
      'Enter the yearly interest rate in percent and the number of years.',
      'Pick how often interest is added. Banks usually say this next to the rate.',
      'Add a monthly deposit if you plan to save every month, and read the final balance and the table.',
    ],
    tips: [
      'Compare savings accounts by their AER or APY, not the nominal rate. Those figures already include the effect of compounding.',
      'Time matters more than rate. Ten extra years at 5% often beats a few extra percent over a short term.',
      'The result is before tax, fees and inflation. Use the Inflation Calculator to see what a future amount buys in today’s money.',
    ],
    faqs: [
      {
        q: 'What is the difference between simple and compound interest?',
        a: 'Simple interest is paid only on the money you put in. Compound interest is also paid on the interest already earned. 10,000 at 5% simple interest earns 500 every year, 5,000 over ten years. Compounded yearly it earns 6,288.95 over the same ten years.',
      },
      {
        q: 'Does compounding more often make a big difference?',
        a: 'Less than people expect. At 5% over ten years, 10,000 grows to 16,288.95 compounded yearly and 16,470.09 compounded monthly. Daily compounding adds only a few more units on top. The rate and the time matter far more than the frequency.',
      },
      {
        q: 'When are the monthly deposits added?',
        a: 'At the end of each month, which is how most standing orders and salary savings work. A deposit made at the start of the month would earn one extra month of interest, so a real account may end slightly higher.',
      },
      {
        q: 'Is this financial advice?',
        a: 'No. It is arithmetic on the numbers you enter. Real returns change over time, and taxes, fees and inflation are not included. Treat the result as an illustration, not a promise.',
      },
    ],
  },
  article: {
    heading: 'Working out compound interest by hand, and checking it here',
    paragraphs: [
      'The formula for a single deposit is short: the final amount is P × (1 + r/n)^(n × t). P is the starting amount, r is the yearly rate as a decimal, n is how many times a year interest is added, and t is the number of years. Every part of the calculator above is built on that line, with deposits added on top.',
      'Take 10,000 at 5% a year for 10 years, compounded once a year. The rate as a decimal is 0.05 and n is 1, so the amount is 10,000 × 1.05^10. 1.05 multiplied by itself ten times is 1.628895, so the final balance is 16,288.95, and the interest is 6,288.95. With simple interest the same money would earn 500 a year, or 5,000 in total. The extra 1,288.95 is the interest earned on interest, and it grows faster every year: in the first year interest is 500, in the tenth year it is 775.66.',
      'Now compound monthly instead. The rate per month is 0.05 / 12, about 0.0041667, and there are 120 months. 1.0041667^120 is 1.647009, so the balance is 16,470.09. Monthly compounding adds 181.14 over ten years. Daily compounding would add only a few units more. That is why banks quote an AER or APY: it folds the frequency into one comparable yearly figure. For 5% compounded monthly, the AER is 5.116%.',
      'Monthly deposits are added with a second formula, the future value of an annuity: D × ((1 + i)^m − 1) / i, where D is the deposit, i the monthly rate and m the number of months. 100 a month at 6% for one year gives 100 × (1.005^12 − 1) / 0.005 = 1,233.56 from 1,200 paid in. The calculator does not use the two formulas separately. It walks month by month, which gives the same totals and also produces the yearly table.',
      'A quick check you can do in your head is the rule of 72: divide 72 by the rate to get roughly how many years money takes to double. At 5% that is 14.4 years; the exact answer is 14.2. If the calculator ever disagrees wildly with that, check whether a rate was typed as 50 instead of 5.',
      'The limits are worth saying plainly. The calculator assumes one fixed rate for the whole term, which savings accounts and markets do not give you. It ignores tax on interest, account fees and inflation, all of which reduce what you really end up with. It is a tool for seeing how the numbers behave, not a forecast, and not financial advice.',
    ],
  },
};

export default copy;
