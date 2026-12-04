import type { ToolCopy } from '../types';

/** Mortgage Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Mortgage Calculator with Taxes, Insurance and Amortization | YappyKit',
  seoDescription:
    'Work out the monthly mortgage payment from the home price, down payment, rate and term, with property tax and insurance added, the total interest and a year-by-year table.',
  heroTitle: 'Mortgage Calculator',
  heroNote:
    'Enter the price of the home, your down payment and the rate. The monthly payment, the full monthly cost with tax and insurance, and the year-by-year balance update as you type.',
  content: {
    howItWorks: [
      'A mortgage starts from the price of the home, not from the loan. You pay part of the price up front as a down payment, and the rest is the loan. Enter the down payment as a percent of the price or as an amount; the calculator shows both.',
      'The loan is repaid in equal monthly payments over the term. Each month, interest is charged on what you still owe at the yearly rate divided by 12, and the rest of the payment reduces the balance. This is the same annuity formula the Loan Calculator uses.',
      'Property tax and home insurance are yearly bills, but many lenders collect a twelfth of each with every payment and pay the bills for you. Add them to see the full monthly cost. Everything is worked out on this page, and nothing you type leaves your device.',
    ],
    steps: [
      'Enter the price of the home and the yearly interest rate the lender quotes.',
      'Enter the down payment, and choose whether it is a percent of the price or an amount.',
      'Enter the term in years, usually 15 or 30.',
      'Optionally add the yearly property tax and home insurance, then read the monthly cost and the year-by-year table.',
    ],
    tips: [
      'Compare a 15-year and a 30-year term by total interest. The shorter term costs more each month and far less overall.',
      'A down payment under 20% often brings mortgage insurance (PMI in the US). Ask the lender for its cost and add it to the insurance field.',
      'Your property tax is usually on the listing or the local tax office website. A rough share of the price is fine for a first look.',
    ],
    faqs: [
      {
        q: 'How is this different from the Loan Calculator?',
        a: 'The Loan Calculator starts from the amount borrowed and suits any loan. This one starts from the home price and the down payment, and adds property tax and insurance to give the monthly cost of owning the home. The payment formula is the same.',
      },
      {
        q: 'Does it include PMI, HOA fees or closing costs?',
        a: 'No. It covers the loan payment, plus property tax and home insurance if you enter them. You can add a yearly PMI or HOA amount to the insurance field to include it in the monthly total. Closing costs are paid once and are not part of the monthly payment.',
      },
      {
        q: 'Does it work for adjustable-rate mortgages?',
        a: 'Only for the fixed period. It assumes one rate for the whole term. When an adjustable rate resets, the payment changes, so run the calculator again with the new rate and the balance left at that point.',
      },
      {
        q: 'Is what I type sent anywhere?',
        a: 'No. The calculation runs as plain JavaScript on this page, and the numbers stay on your device.',
      },
    ],
  },
  article: {
    heading: 'What a mortgage payment is made of, with a worked example',
    paragraphs: [
      'Take a home priced at 400,000 with a 20% down payment. The down payment is 80,000, so the loan is 320,000. At 6.5% a year for 30 years, the monthly rate is 0.065 / 12 and there are 360 payments. The annuity formula, P × i / (1 − (1 + i)^−n), gives a payment of 2,022.62. Over 30 years that is 728,142.36 in payments, so the interest comes to 408,142.36: more than the loan itself.',
      'The first payment shows why. Interest that month is 320,000 × 0.065 / 12 = 1,733.33, so only 289.28 of the 2,022.62 reduces the balance. The share going to the balance grows a little every month. The year-by-year table makes this visible: in the first years most of each payment is interest, and in the last years almost all of it is principal.',
      'The term changes the total far more than the payment. The same 320,000 over 15 years costs 2,787.54 a month, about 765 more, but the total interest falls to 181,757.84, less than half. The down payment matters too. Put down 10% instead of 20% and the loan is 360,000, the payment is 2,275.44 and the interest over 30 years is 459,160.16. On top of that, many lenders charge mortgage insurance when the down payment is under 20%.',
      'The loan payment is not the whole monthly cost. Say the property tax is 4,800 a year and home insurance is 1,200 a year. A lender that collects them with the payment (an escrow account in the US) adds 400 and 100 a month, so the total is 2,522.62. Enter both to see the figure a budget has to cover. Lenders often call the four parts together PITI: principal, interest, taxes and insurance.',
      'The calculator has limits. It assumes a fixed rate for the full term and ignores mortgage insurance, HOA or service charges, closing costs, points and rate changes. Tax and insurance bills rise over time, while the calculator holds them flat. Lenders round and date payments in their own way, so their schedule can differ by small amounts. Use it to compare homes, terms and down payments, and rely on the lender loan estimate for the real figures. It is arithmetic, not financial advice.',
    ],
  },
};

export default copy;
