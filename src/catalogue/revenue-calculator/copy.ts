import type { ToolCopy } from '../types';

/** Revenue Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Revenue Calculator: Monthly Revenue and Growth Projection | YappyKit',
  seoDescription:
    'Work out revenue from price and units sold, then project it month by month at a steady growth rate. Find the growth you need to reach a target. Runs in your browser.',
  heroTitle: 'Revenue Calculator',
  heroNote:
    'Enter your price, units sold a month and a monthly growth rate. You see revenue this month, revenue at the end of the period, the total, and a month-by-month table.',
  content: {
    howItWorks: [
      'Revenue is price times units sold. A price of 25 and 400 units a month is 10,000 a month.',
      'The projection treats month 1 as this month, at today\'s revenue, and grows each later month by the same percentage. At 5% a month, month 2 is 10,500, month 3 is 11,025, and month 12 is 17,103.39. The total adds every month in the period.',
      'A target monthly revenue runs the sum backwards: it finds the steady monthly growth that takes this month\'s revenue to the target by the last month. It is the compound growth formula with months in place of years. The sums run on this page; nothing you type is sent anywhere.',
    ],
    steps: [
      'Enter your price per unit and the units you sell in a month.',
      'Enter a monthly growth rate. Use a negative number to see a decline.',
      'Enter how many months to project, up to 120.',
      'Add a target monthly revenue if you want the growth rate it takes, then read the results and the table.',
    ],
    tips: [
      'Small monthly rates add up fast: 5% a month is about 80% a year, not 60%.',
      'If you sell several products, use your average price, or total revenue as the price with 1 as the units.',
      'Revenue is not profit. Use the Break-even Calculator and the Profit Margin Calculator to see what the revenue leaves after costs.',
    ],
    faqs: [
      {
        q: 'What is the difference between revenue and profit?',
        a: 'Revenue is all the money that comes in from sales. Profit is what is left after costs. A shop with 10,000 of revenue and 8,000 of costs has 2,000 of profit. This calculator works out revenue only.',
      },
      {
        q: 'Why is month 1 not grown?',
        a: 'Month 1 is this month, at the revenue you enter. Growth starts from month 2. So a 12-month projection has 11 steps of growth, and the target growth rate is worked out over the same 11 steps.',
      },
      {
        q: 'How does monthly growth turn into yearly growth?',
        a: 'It compounds. Yearly growth is (1 + monthly rate)^12 minus 1. 2% a month is 26.82% a year, 5% a month is 79.59% a year, and 10% a month is 213.84% a year.',
      },
      {
        q: 'Can I model a decline?',
        a: 'Yes. Enter a negative growth rate, such as -3, and each month is 3% lower than the one before.',
      },
    ],
  },
  article: {
    heading: 'Projecting a year of revenue for a small online shop',
    paragraphs: [
      'An online shop sells a planner for 25. Last month it sold 400, so its revenue is 25 × 400 = 10,000 a month. That first number needs no growth rate at all, and for many people it is the whole question: price times units, for one month.',
      'The owner thinks sales can grow 5% a month for the next year. The calculator treats this month as month 1 at 10,000, then multiplies by 1.05 for each month after. Month 2 is 10,500, month 3 is 11,025, and month 12 is 10,000 × 1.05^11 = 17,103.39. Adding all twelve months gives 159,171.27 for the year. The table under the results lists every month with a running total, so you can see when the shop crosses a figure that matters to you.',
      'Steady monthly growth is easy to underestimate. 5% a month sounds modest, but over twelve months it compounds to 79.59%, not the 60% you get by adding twelve fives. At 10% a month the twelfth month would be 28,531.17, almost three times the first. A rate that feels small in one month can describe a very fast-growing business over a year.',
      'The owner can also ask the question the other way round. Suppose the goal is 20,000 a month by month 12. Enter it as the target monthly revenue, and the calculator finds the steady growth that gets there: 6.5% a month, worked out as 2^(1/11) minus 1, because revenue has to double over 11 steps. If the goal were 15,000 instead, the answer would be 3.75% a month. Seeing the rate a target needs is often more useful than guessing a rate and looking at the result.',
      'Use the projection as a sketch, not a forecast. Real sales rise and fall with seasons, launches and advertising, and no business grows at exactly the same rate every month. The calculator also says nothing about costs, refunds, sales tax or VAT, so the revenue it shows is not money the business keeps. Pair it with a margin and a break-even check before you plan around the number.',
    ],
  },
};

export default copy;
