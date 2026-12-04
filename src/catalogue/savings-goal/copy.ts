import type { ToolCopy } from '../types';

/** Savings Goal Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Savings Goal Calculator: Monthly Saving to Reach a Target | YappyKit',
  seoDescription:
    'Find the monthly saving that reaches a savings goal by a date you choose, with interest, or how long a monthly amount takes to get there. Runs in your browser.',
  heroTitle: 'Savings Goal Calculator',
  heroNote:
    'Enter your goal, what you have saved, and a goal date. You get the amount to save each month, with interest included. Or enter a monthly amount and see how long the goal takes.',
  content: {
    howItWorks: [
      'In "By a date" mode, the calculator counts the whole months from today to your goal date. It then finds the deposit that, paid at the end of each month and earning interest, reaches the goal on time.',
      'Interest is added each month at the yearly rate divided by 12. To save 10,000 in 36 months at 5%, you need 258.04 a month. With no interest, you would need 277.78.',
      'In "At a monthly amount" mode, it adds your deposit and the interest month by month until the balance reaches the goal. Saving 200 a month at 5%, 10,000 takes 46 months, or 3 years 10 months. All the sums run on this page, and nothing you enter leaves your device.',
    ],
    steps: [
      'Choose "By a date" or "At a monthly amount".',
      'Enter your savings goal and what you have saved so far.',
      'Pick a goal date, or enter the amount you can save each month.',
      'Enter the yearly interest rate your savings earn, then read the result.',
    ],
    tips: [
      'Savings you already have count. They earn interest too, so they lower the monthly amount you need.',
      'A month counts only when its date comes round. From 4 December, a goal on 3 December three years later gives 35 deposits, not 36.',
      'If your goal is years away, raise it for inflation first. The inflation calculator shows what today\'s price will be then.',
    ],
    faqs: [
      {
        q: 'When are deposits made?',
        a: 'At the end of each month, starting one month from today. The last deposit falls on or just before your goal date.',
      },
      {
        q: 'How is interest worked out?',
        a: 'Interest is added monthly at the yearly rate divided by 12. Many savings accounts work this way. Accounts that pay interest once a year will give a little less.',
      },
      {
        q: 'What if my savings already reach the goal?',
        a: 'Then the monthly amount is zero. If what you have saved, plus interest, reaches the goal by the date, the calculator says you do not need to add more.',
      },
      {
        q: 'Does it include tax on interest?',
        a: 'No. Use the rate you expect after tax if interest on your savings is taxed.',
      },
    ],
  },
  article: {
    heading: 'Turning a savings goal into a monthly number',
    paragraphs: [
      'A goal like "10,000 for a car in three years" is easier to reach once it becomes a monthly amount. Divide 10,000 by 36 months and you get 277.78. That is the answer with no interest. Put the money in an account that pays 5% a year, and the interest does some of the work. The calculator says 258.04 a month is enough. Over three years, that is about 700 less from your own pocket.',
      'Money you have already saved helps twice. It counts toward the goal, and it earns interest for the whole time. Say you want 20,000 in two years and you have 2,000 saved. At 4%, you need 714.98 a month. Without the 2,000, you would need more than 800. Enter what you have, even if it is small.',
      'The goal date sets the number of deposits. The calculator counts whole months from today, and a month counts only when its date comes round. If today is 4 December, a goal date of 4 December three years later gives 36 deposits. A goal date one day earlier gives 35, because the 36th deposit would be too late. The first deposit is one month from today.',
      'Sometimes the question is the other way round. You know you can put aside 200 a month, and you want to know when you will reach 10,000. Switch to "At a monthly amount". At 5% interest, the balance passes 10,000 in month 46, which is 3 years 10 months. With no interest it takes 50 months. The calculator also shows how much of the final balance is interest.',
      'For a goal many years away, think about inflation. A car that costs 30,000 today will probably cost more in five years. Use the inflation calculator to estimate the future price, then enter that figure as your goal here. Saving for today\'s price can leave you short on the day.',
      'This calculator has limits. It assumes one steady interest rate, added monthly, and the same deposit every month. It does not include tax on interest, account fees or changes in the rate. Real savings rates change, and you may miss a month or add extra. Check your plan every few months and run the numbers again.',
    ],
  },
};

export default copy;
