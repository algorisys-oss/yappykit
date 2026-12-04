import type { ToolCopy } from '../types';

/** Commission Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Commission Calculator: Flat and Tiered Sales Commission | YappyKit',
  seoDescription:
    'Work out sales commission and total pay from a flat rate or tiered rates, with base pay. Enter an earnings goal to see the sales it takes. Runs in your browser.',
  heroTitle: 'Commission Calculator',
  heroNote:
    'Enter your sales and your commission rate, or up to three tiers of rates. You see the commission, your total pay with base salary, and the sales you need for an earnings goal.',
  content: {
    howItWorks: [
      'With a flat rate, commission is the sales times the rate. Sales of 60,000 at 5% pay 3,000. Base pay, if you have it, is added on top to give total earnings.',
      'With tiered rates, each rate is paid only on the sales inside its tier, the way income tax brackets work. With 5% up to 10,000, 8% up to 50,000 and 10% above, sales of 60,000 pay 500 + 3,200 + 1,000 = 4,700. A table shows the sales and commission in each tier.',
      'An earnings goal runs the sum backwards. The calculator takes off your base pay, then fills each tier in turn until the commission reaches what is left. Everything runs on this page, so your pay figures stay on your device.',
    ],
    steps: [
      'Choose "Flat rate" or "Tiered rates".',
      'Enter your sales for the period, and your rate or your tier rates and where each tier ends.',
      'Add base pay and an earnings goal if you have them.',
      'Read the commission, total earnings and effective rate, and the sales you need for your goal.',
    ],
    tips: [
      'Leave "Tier 2 ends at" blank for a plan with only two tiers.',
      'The effective rate, commission divided by all sales, is the fair way to compare a tiered plan with a flat one.',
      'If your plan pays the higher rate on all sales once you pass a threshold, this is not that plan. Ask how your tiers are applied before you rely on the number.',
    ],
    faqs: [
      {
        q: 'How do tiered commission rates work?',
        a: 'In the most common kind, called marginal or graduated, each rate applies only to the sales inside its tier. Crossing into a higher tier raises the rate on the next sales, never on the ones already made. This calculator uses that method.',
      },
      {
        q: 'What is a retroactive tier?',
        a: 'Some plans pay the rate of the highest tier you reach on every sale, back to the first one. With 10% on everything above 50,000, sales of 60,000 would pay 6,000 instead of 4,700. That is a different plan, and this calculator does not compute it; for it, use the flat rate with the top tier rate.',
      },
      {
        q: 'Is commission worked out on revenue or profit?',
        a: 'It depends on the plan. Many pay on revenue; some pay on gross profit or margin. Enter whichever figure your plan uses as the sales.',
      },
      {
        q: 'Does this include tax?',
        a: 'No. The figures are gross, before income tax and other deductions. Your payslip will show less.',
      },
    ],
  },
  article: {
    heading: 'Reading a tiered commission plan, and the sales a pay goal takes',
    paragraphs: [
      'A salesperson joins a company with a base pay of 2,000 a month and a tiered commission plan: 5% on sales up to 10,000, 8% on sales from 10,000 to 50,000, and 10% on everything above 50,000. In a good month she sells 60,000. What does she earn?',
      'Work through the tiers from the bottom. The first 10,000 of sales earn 5%, which is 500. The next 40,000, from 10,000 up to 50,000, earn 8%, which is 3,200. The last 10,000, above 50,000, earn 10%, which is 1,000. Her commission is 500 + 3,200 + 1,000 = 4,700, and with base pay she takes home 6,700 before tax. Her effective rate is 4,700 / 60,000, or 7.83%. The table on this page shows the same breakdown, one row per tier.',
      'Now turn it around. She wants to earn 6,000 in a month, base pay included. Take off the base pay and 4,000 must come from commission. The first tier gives at most 500, which leaves 3,500. The second tier gives at most 3,200, which leaves 300. At 10%, 300 of commission needs 3,000 of sales in the top tier. So she needs 50,000 + 3,000 = 53,000 in sales. Enter 6,000 as the earnings goal and the calculator gives the same answer.',
      'The tier method matters a lot. In some plans the top rate applies to every sale once you pass a threshold. Under that rule, 60,000 of sales at 10% would pay 6,000 rather than 4,700. Those plans create a cliff: one more sale can raise pay by hundreds. Graduated plans, like the one here, have no cliff. If your contract does not say which kind you have, ask before you plan around a number.',
      'A flat plan is the simple case. At 5% on all sales, 60,000 pays 3,000, and the sales needed for any goal are the goal minus base pay, divided by the rate. Switching between the two modes is a quick way to compare a job offer with a flat rate against one with tiers.',
      'This calculator has limits worth saying. It handles up to three tiers and one base pay. It does not model caps, draws against commission, clawbacks for returned orders, split deals or quarterly accelerators, which many real plans include. It also shows gross pay, before tax. Use it to understand the shape of a plan, and check the final figure against your contract.',
    ],
  },
};

export default copy;
