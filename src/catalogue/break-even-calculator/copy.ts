import type { ToolCopy } from '../types';

/** Break-even Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Break-even Calculator: Units and Revenue to Cover Costs | YappyKit',
  seoDescription:
    'Find how many units you must sell, and how much revenue you need, to cover your fixed costs. Add a profit target to see the sales it takes. Runs in your browser.',
  heroTitle: 'Break-even Calculator',
  heroNote:
    'Enter your fixed costs, your price per unit and what each unit costs you. The units and revenue you need to break even update as you type, with a table of profit at other sales levels.',
  content: {
    howItWorks: [
      'Each sale brings in its price and costs you its variable cost. What is left is the contribution: the part of each sale that pays towards fixed costs. Break-even units are the fixed costs divided by the contribution per unit.',
      'With fixed costs of 10,000, a price of 50 and a variable cost of 30, each unit contributes 20. You need 10,000 / 20 = 500 units, which is 25,000 in revenue. When the answer is not a whole number, the units are rounded up, because part of a sale is not a sale.',
      'A profit target is added to the fixed costs, so the same formula tells you the sales it takes to earn that profit. The table shows profit or loss at half, three quarters, one, one and a quarter, one and a half and two times the break-even sales. All of it is worked out on this page.',
    ],
    steps: [
      'Enter your fixed costs for a period, such as a month.',
      'Enter the price you charge per unit and the variable cost of each unit.',
      'Add a profit target if you want to know the sales it takes to earn it.',
      'Read the break-even units and revenue, then check the table for profit at other sales levels.',
    ],
    tips: [
      'Use the same period for everything. Monthly fixed costs give a monthly break-even.',
      'A small price rise moves break-even more than it looks, because all of it goes into the contribution.',
      'If the price is at or below the variable cost, no amount of sales breaks even. The calculator says so instead of showing a number.',
    ],
    faqs: [
      {
        q: 'What counts as a fixed cost?',
        a: 'A cost that stays the same whatever you sell in the period: rent, salaries, insurance, software subscriptions, loan payments. Costs that rise with each sale, such as materials, packaging, shipping and payment fees, are variable costs.',
      },
      {
        q: 'What is the contribution margin?',
        a: 'It is the price minus the variable cost, the money each sale adds towards fixed costs and then profit. The calculator shows it per unit and as a share of the price. A price of 50 and a variable cost of 30 give a contribution of 20, or 40%.',
      },
      {
        q: 'Why is break-even revenue not always units times price?',
        a: 'Break-even revenue is worked out at the exact break-even point, which can fall part way through a unit. The units figure is rounded up to the next whole sale. With fixed costs of 10,001, the exact point is 500.05 units and 25,002.50 in revenue; the units shown are 501.',
      },
      {
        q: 'Can I use this for a service business?',
        a: 'Yes. A unit can be an hour, a booking or a client a month. Use your rate as the price and whatever each one costs you to deliver as the variable cost.',
      },
    ],
  },
  article: {
    heading: 'How many coffees a coffee cart has to sell each month',
    paragraphs: [
      'Picture a coffee cart. Each month it pays 3,000 in fixed costs: the pitch fee, the van loan, insurance and the card reader subscription. It sells a coffee for 4.50, and the beans, milk, cup and lid for one coffee cost 1.50. Those are the three numbers the calculator needs.',
      'Each coffee contributes 4.50 minus 1.50, which is 3.00, towards the fixed costs. To cover 3,000 the cart has to sell 3,000 / 3.00 = 1,000 coffees a month. That is 4,500 in revenue. Spread over 30 days it is about 34 coffees a day. Below that the cart loses money; above it, every coffee adds 3.00 of profit.',
      'Now try a price of 5.00. The contribution rises to 3.50, and break-even falls to 3,000 / 3.50 = 857.14 coffees, which rounds up to 858. A 50 cent rise, about 11% on the price, cuts the sales needed by roughly 14%. This works because the whole price rise goes into the contribution, while the fixed costs stay where they were. Cutting a variable cost has the same effect.',
      'Break-even is the floor, not the goal. Say the owner wants 1,500 a month in profit. Enter it as the profit target and the calculator adds it to the fixed costs: (3,000 + 1,500) / 3.00 = 1,500 coffees at the old price. The table under the results shows the same idea in another way, with profit or loss at half the break-even sales, at break-even and at twice it.',
      'A break-even figure is also a quick test of a plan. If the cart can only serve about 25 customers a day at its pitch, the numbers say it will not cover its costs at 4.50, whatever happens. It is better to learn that from a calculator than from six months of losses.',
      'The model has honest limits. It assumes one price and one variable cost at every volume, while real costs change: suppliers give discounts on bigger orders, and fixed costs jump when you need a second van. It works with one product, or with averages if you sell several. It ignores tax and timing, such as customers who pay late. Treat the answer as a guide to the scale of sales you need, not a forecast.',
    ],
  },
};

export default copy;
