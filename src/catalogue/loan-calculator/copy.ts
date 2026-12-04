import type { ToolCopy } from '../types';

/** Loan and EMI Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Loan and EMI Calculator with Amortization Table | YappyKit',
  seoDescription:
    'Work out the monthly payment (EMI) on any loan, the total interest, and a month-by-month amortization table. Add an extra payment to see how much sooner you finish.',
  heroTitle: 'Loan and EMI Calculator',
  heroNote:
    'Enter the amount borrowed, the yearly interest rate and the term. The monthly payment, the total interest and the full repayment table update as you type.',
  content: {
    howItWorks: [
      'Most loans, from car loans to mortgages to Indian home loans, are repaid in equal monthly payments. In India this payment is called the EMI, the equated monthly instalment. The maths is the same everywhere: it is the payment that brings the balance to exactly zero on the last month.',
      'Each month, interest is charged on what you still owe, at the yearly rate divided by 12. Your payment covers that interest first, and the rest reduces the balance. Early on most of the payment is interest; near the end almost all of it is principal.',
      'An extra monthly payment goes straight to the balance, so less interest is charged every month after it and the loan ends sooner. The table shows each month, or each year for long loans. Everything is worked out on this page and nothing you type leaves your device.',
    ],
    steps: [
      'Enter the loan amount.',
      'Enter the yearly interest rate in percent, as the lender quotes it.',
      'Enter the term in years or months.',
      'Optionally add an extra amount you could pay each month, then read the payment, the total interest and the table.',
    ],
    tips: [
      'Compare two loans by total interest, not only by monthly payment. A longer term lowers the payment but can double the interest.',
      'Even a small extra payment early in a long loan saves a lot, because every month after it is charged on a smaller balance.',
      'Ask your lender whether extra payments carry a fee and whether they shorten the term or lower the payment. This calculator assumes they shorten the term.',
    ],
    faqs: [
      {
        q: 'Is the EMI the same as the monthly payment on a loan calculator?',
        a: 'Yes. EMI is the name used in India for an equal monthly repayment, and it is worked out with the same annuity formula any loan calculator uses: P × i × (1 + i)^n / ((1 + i)^n − 1), where i is the yearly rate divided by 12 and n is the number of months.',
      },
      {
        q: 'Why is so much of my early payment interest?',
        a: 'Because interest is charged on the balance, and the balance is largest at the start. On a 10,00,000 loan at 9%, the first month’s interest is 7,500 of an 8,997.26 EMI, so only 1,497.26 reduces the loan. The split shifts a little in your favour every month.',
      },
      {
        q: 'Does this include fees, insurance or a changing rate?',
        a: 'No. It assumes one fixed rate for the whole term and no fees, insurance or taxes. Floating-rate loans change their payment or term when the rate moves, so treat the result as a guide and check the lender’s own schedule before you sign. It is arithmetic, not financial advice.',
      },
      {
        q: 'Is what I type sent anywhere?',
        a: 'No. The calculation is plain JavaScript on this page, and the numbers you enter never leave your device.',
      },
    ],
  },
  article: {
    heading: 'How an EMI is worked out, with a home loan as the example',
    paragraphs: [
      'An equal monthly payment has to do two jobs at once: pay the interest that month, and pay back a slice of the loan, so that after the last payment nothing is owed. There is exactly one payment that does this, and the formula for it is P × i / (1 − (1 + i)^−n). P is the amount borrowed, i is the monthly rate (the yearly rate divided by 12, as a decimal) and n is the number of months.',
      'Take a small loan first, because it can be checked on paper. Borrow 10,000 at 6% a year for 12 months. The monthly rate is 0.06 / 12 = 0.005. 1.005 raised to the power −12 is 0.941905, so the bottom of the formula is 1 − 0.941905 = 0.058095. The top is 10,000 × 0.005 = 50. 50 divided by 0.058095 is 860.66, the monthly payment. Twelve payments of 860.66 are 10,327.97, so the loan costs 327.97 in interest. In the first month, interest is 10,000 × 0.005 = 50, so 810.66 of the payment goes to the balance.',
      'Now a typical Indian home loan: ₹10,00,000 at 9% for 20 years. The monthly rate is 0.0075 and there are 240 months. The formula gives an EMI of ₹8,997.26. Over 240 months you pay ₹21,59,342 in total, which means ₹11,59,342 in interest: more than the amount you borrowed. In the first month, interest is ₹7,500, so only ₹1,497.26 of the EMI reduces the loan. That is why the outstanding balance seems to fall so slowly in the first years of a long loan.',
      'Extra payments change the picture sharply. Pay ₹2,000 a month on top of the same EMI and the loan is cleared in 154 months instead of 240, a little under 13 years instead of 20. Total interest falls from ₹11,59,342 to about ₹6,86,193, a saving of roughly ₹4,73,000 for ₹2,000 a month. Type the numbers above with an extra payment of 2,000 and the table shows the month the balance reaches zero.',
      'The calculator has limits you should know. It assumes the rate never changes, while many home loans float with a benchmark rate. It leaves out processing fees, insurance, taxes and any prepayment charge. Some lenders round each payment or calculate interest daily, so their schedule can differ by small amounts. Use the result to compare options and to plan, and rely on your lender’s own statement for the exact figures. It is a calculation, not financial advice.',
    ],
  },
};

export default copy;
