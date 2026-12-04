import type { ToolCopy } from '../types';

/** Inflation Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Inflation Calculator: Future Cost and Purchasing Power | YappyKit',
  seoDescription:
    'See what something costing a given amount today will cost in future years, and what a future sum is worth in today\'s money, at an inflation rate you choose. Runs in your browser.',
  heroTitle: 'Inflation Calculator',
  heroNote:
    'Enter an amount, a yearly inflation rate and a number of years. You see what today\'s price will grow to, what that sum will buy in today\'s money, and how much buying power is lost.',
  content: {
    howItWorks: [
      'Inflation compounds like interest. At 3% a year, a price of 100 becomes 103 after one year and 134.39 after ten, because each year\'s rise is on top of the last.',
      'Purchasing power runs the same sum the other way. 100 received in ten years, at 3% inflation, buys what 74.41 buys today. That is a loss of 25.59% in buying power.',
      'You choose the rate. The calculator does not hold historical price data for any country, so it cannot tell you what actual inflation was in a past year. Everything runs on this page, and nothing you enter leaves your device.',
    ],
    steps: [
      'Enter an amount: a price today, or a sum you expect to have later.',
      'Enter the yearly inflation rate you want to assume.',
      'Enter the number of years.',
      'Read the future cost, the value in today\'s money and the buying power lost, then the year-by-year table.',
    ],
    tips: [
      'Try two or three rates, such as 2%, 4% and 6%, to see how much the answer depends on the rate.',
      'Many central banks aim for inflation of about 2% a year, but actual inflation is often higher or lower.',
      'To plan a goal for later, such as school fees in 15 years, find the future cost here first, then use the savings goal calculator to plan for it.',
    ],
    faqs: [
      {
        q: 'Where does the inflation rate come from?',
        a: 'From you. This page holds no official price index data. Look up your country\'s recent consumer price inflation from its statistics office, or use a central bank\'s target, and enter that as your assumption.',
      },
      {
        q: 'What is purchasing power?',
        a: 'It is what a sum of money will buy. When prices rise, the same sum buys less. The calculator shows a future sum in today\'s money, so you can compare it with prices you know.',
      },
      {
        q: 'Can I enter deflation?',
        a: 'Yes. Enter a negative rate, such as −1. Prices then fall each year, and a future sum is worth more in today\'s money.',
      },
      {
        q: 'Why do prices of things I buy rise faster than the rate?',
        a: 'An inflation figure is an average over a basket of goods and services. Some items, such as rent, school fees or health care, can rise much faster than the average, and others more slowly. Use a rate that fits the thing you are planning for.',
      },
    ],
  },
  article: {
    heading: 'How a steady rate of inflation adds up',
    paragraphs: [
      'Three percent a year sounds small. Over one year, a basket of shopping that cost 100 costs 103. But the rise repeats every year, and each rise is on the bigger price. After ten years the same basket costs 134.39. After twenty it costs 180.61. Enter 100, 3% and 10 years, and the year-by-year table shows each step.',
      'The same sum works the other way for savings. Suppose you will have 1,000,000 in 30 years and inflation runs at 3%. In today\'s money, that sum buys what about 411,987 buys now. The number on the statement will be 1,000,000, but it will pay for less than half of what it pays for today. This is why a long-term goal should be planned in future money, not today\'s.',
      'A useful example is a cost you know you will face. Suppose a course costs 50,000 today and your child will start it in 25 years. At 2% inflation, it will cost about 82,030. At 4%, the cost is much higher. The rate you choose changes the answer a lot over long periods, so try a few rates and plan for a range, not a single figure.',
      'The page asks you for the rate because no single figure is right. Official inflation rates are averages over a basket of goods, and they change from year to year. Rent, health care and education often rise faster than the average. Electronics often get cheaper. This calculator does not include historical price data, so it cannot tell you what 100 in a past year is worth today. For that, you need your country\'s official price index.',
      'The result for buying power lost is a share of today\'s value. At 3% for 10 years, a sum loses 25.59% of what it can buy. If your savings earn less than inflation after tax, their real value falls, even when the balance goes up. Comparing your interest rate with your inflation assumption is a quick check of whether savings keep up.',
      'This calculator has limits. It uses one steady rate for every year, while real inflation moves up and down. It works in whole years. It does not include tax, interest or wage growth. Use it to see the size of the effect over time, and treat the figures as estimates built on your own assumption.',
    ],
  },
};

export default copy;
