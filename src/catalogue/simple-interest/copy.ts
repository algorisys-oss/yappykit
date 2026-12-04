import type { ToolCopy } from '../types';

/** Simple Interest Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Simple Interest Calculator: Interest, Principal, Rate or Time | YappyKit',
  seoDescription:
    'Work out simple interest with I = P × r × t, or solve for the principal, the rate or the time from the other three. Shows the total with interest as you type.',
  heroTitle: 'Simple Interest Calculator',
  heroNote:
    'Pick what you want to work out, then enter the other three values. The answer and the total with interest update as you type.',
  content: {
    howItWorks: [
      'Simple interest is charged or paid on the original amount only. The formula is I = P × r × t: the principal, times the yearly rate as a decimal, times the time in years. The interest is the same every year, because it never earns interest of its own.',
      'Any three of the four values fix the fourth. Choose Interest, Principal, Rate or Time at the top, and the calculator rearranges the formula for you. Time can be entered in years or months; months are divided by 12.',
      'The result shows the value you asked for, the principal plus interest, and the interest for one year. Everything is worked out on this page, and nothing you type leaves your device.',
    ],
    steps: [
      'Choose what you want to work out: the interest, the principal, the rate or the time.',
      'Enter the other three values. Enter the rate as a yearly percent.',
      'For time, choose years or months.',
      'Read the answer and the total. Copy any value with its button.',
    ],
    tips: [
      'To compare with compound interest, put the same numbers into the Compound Interest Calculator. Over a few years the gap is small; over decades it is large.',
      'A loan quoted at a flat rate uses simple interest on the full amount for the whole term, even as you repay it. Its true rate is much higher than the flat rate.',
      'If a deposit pays interest out to you each year instead of adding it to the balance, simple interest is the right model.',
    ],
    faqs: [
      {
        q: 'What is the difference between simple and compound interest?',
        a: 'Simple interest is paid on the principal only. Compound interest is also paid on interest already added. 5,000 at 4% for 10 years earns 2,000 with simple interest, and 2,401.22 with interest compounded yearly.',
      },
      {
        q: 'How do I enter a time in days?',
        a: 'Convert it to months or years first. 90 days is about 3 months, or 90 / 365 = 0.2466 years. Some lenders divide by 360 instead of 365, which gives slightly more interest, so check which your lender uses.',
      },
      {
        q: 'Why does solving for time say the rate must be more than 0?',
        a: 'With no rate, or no principal, no interest is ever earned, so no length of time gives the interest you entered. The calculator says so instead of showing an endless answer.',
      },
      {
        q: 'Is what I type sent anywhere?',
        a: 'No. The calculation runs as plain JavaScript on this page, and the numbers stay on your device.',
      },
    ],
  },
  article: {
    heading: 'The simple interest formula, rearranged four ways',
    paragraphs: [
      'The formula is I = P × r × t. P is the principal, the amount lent or deposited. r is the yearly rate as a decimal, so 4% is 0.04. t is the time in years. Lend 5,000 at 4% for 3 years and the interest is 5,000 × 0.04 × 3 = 600. Each year adds the same 200, and at the end you have 5,600.',
      'The same equation can be turned round to find any one value. To find the principal, divide the interest by the rate times the time: 600 / (0.04 × 3) = 5,000. To find the rate, divide the interest by the principal times the time: 600 / (5,000 × 3) = 0.04, or 4%. To find the time, divide the interest by the principal times the rate: 600 / (5,000 × 0.04) = 3 years. This is what the four buttons at the top of the calculator do.',
      'Time is in years because the rate is yearly. For 18 months, t is 1.5. For 6 months, t is 0.5, so 5,000 at 4% for 6 months earns 100. If a lender quotes a monthly rate, multiply it by 12 to get the yearly rate first, or the answer will be twelve times too small.',
      'Simple interest is common in short loans, some car loans, treasury bills, bonds that pay a fixed coupon, and deposits that pay interest out instead of keeping it. Savings accounts and most long loans compound instead. The difference grows with time. 5,000 at 4% for 3 years earns 600 with simple interest and 624.32 with yearly compounding. Over 10 years, simple interest gives 2,000 and yearly compounding gives 2,401.22.',
      'The calculator has limits. It treats a year as one unit and does not count days, so it does not follow the 365-day or 360-day rules some lenders use. It ignores fees, taxes and early repayment. When a loan is repaid in instalments, the interest a lender charges depends on how it treats the falling balance, and a flat-rate quote is not the same as the rate on the balance. Use it to check a figure or compare quotes, and rely on the lender for the exact amount.',
    ],
  },
};

export default copy;
