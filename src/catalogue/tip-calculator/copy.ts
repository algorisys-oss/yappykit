import type { ToolCopy } from '../types';

/** Tip Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Tip Calculator: Tip, Total and Each Share | YappyKit',
  seoDescription:
    'Work out the tip and the total on a bill at any rate, split it between people, and round each share up. A table shows 10% to 25% at a glance.',
  heroTitle: 'Tip Calculator',
  heroNote:
    'Enter the bill and the tip you want to leave. You see the tip, the total and what each person pays, with an option to round each share up to a whole amount.',
  content: {
    howItWorks: [
      'The tip is the bill times the rate. A 15% tip on 84 is 12.60, and the total is 96.60.',
      'With more than one person, the total is divided evenly. Three people on that bill pay 32.20 each, of which 4.20 is tip.',
      'With rounding on, each share goes up to the next whole amount: 33 each, 99 in all. The tip becomes 15, which is 17.86% of the bill, and the calculator says so. Nothing you type leaves this page.',
    ],
    steps: [
      'Enter the bill.',
      'Enter the tip as a percentage.',
      'Enter how many people are paying, and tick the rounding box if you want whole amounts.',
      'Read the tip, the total and each share, or compare the usual rates in the table.',
    ],
    tips: [
      'Many tipping guides suggest tipping on the bill before tax. Enter the pre-tax amount if you follow that.',
      'Check the bill for a service charge first. If one is already added, a further tip is a choice, not a custom.',
      'For a group where people ordered different amounts, use Split the Bill, which shares tax and tip in proportion.',
    ],
    faqs: [
      {
        q: 'How do I work out a 15% tip quickly?',
        a: 'Take 10% by moving the decimal point one place left, then add half of that. On 84, 10% is 8.40 and half is 4.20, so 15% is 12.60.',
      },
      {
        q: 'Should I tip on the total before or after tax?',
        a: 'Custom varies by country and by person. Many guides suggest the amount before tax, since tax is not part of the service. Enter whichever figure you prefer as the bill.',
      },
      {
        q: 'What does rounding each share up do to the tip?',
        a: 'It raises it a little. Each share goes up to the next whole amount, and the extra goes to the tip. The calculator shows the tip as a real percentage after rounding.',
      },
      {
        q: 'How much should I tip?',
        a: 'It depends on where you are. In the United States, 15% to 20% at a restaurant is common. In much of Europe and Asia, service is included or tips are small. Follow local custom.',
      },
    ],
  },
  article: {
    heading: 'Working out a tip, and what rounding up costs',
    paragraphs: [
      'Three friends have dinner and the bill comes to 84. They want to leave 15%. The tip is 84 × 0.15 = 12.60, and the total is 96.60. Split three ways, that is 32.20 each, with 4.20 of each share going to the tip. Those are the numbers the calculator shows for the defaults.',
      'Paying 32.20 in cash is awkward, so many people round up. With the rounding box ticked, each share goes to 33, and the total becomes 99. The tip is now 99 - 84 = 15, which is 17.86% of the bill rather than 15%. Rounding is a small gift to the server, and the calculator shows its true size so you can decide.',
      'To work a tip out in your head, start from 10%. Move the decimal point one place left: 10% of 84 is 8.40. Half of that is 5%, or 4.20. Add them for 15%, 12.60. Double the 10% for 20%, 16.80. The table under the calculator lists 10%, 15%, 18%, 20% and 25% for your bill, so you can compare without doing any of this.',
      'Whether to tip on the amount before or after tax is a matter of custom. Many tipping guides say before, because tax is not part of the service. On a bill of 84 with 8% tax, the difference in a 15% tip is about 1. Enter the figure you want to tip on as the bill.',
      'Tipping norms differ a great deal. In the United States and Canada, restaurant staff often earn much of their pay from tips, and 15% to 20% is common. In many European countries a service charge is included in prices, and people leave small change. In Japan, tipping is unusual. When in doubt, read the bill for a service charge before adding a tip.',
      'This calculator splits a bill evenly. It does not handle people who ordered different amounts, or tax added separately from the tip. For those, the Split the Bill tool charges each person for their own order and shares tax and tip in proportion. Amounts here are shown to the currency’s usual decimals.',
    ],
  },
};

export default copy;
