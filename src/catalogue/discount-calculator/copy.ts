import type { ToolCopy } from '../types';

/** Discount Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Discount Calculator: Sale Price, Savings and Stacked Discounts | YappyKit',
  seoDescription:
    'Work out the sale price and what you save from a percentage off, stack up to three discounts to see the real total, or find the price before a discount.',
  heroTitle: 'Discount Calculator',
  heroNote:
    'Enter a price and a percentage off to see what you pay and what you save. Add a second or third discount to see what a stacked offer is really worth, or work back from a sale price to the original.',
  content: {
    howItWorks: [
      'One discount is a percentage of the price taken off. 25% off 80 takes off 20, so you pay 60.',
      'Stacked discounts are taken one after another. "20% off, then an extra 10% at the till" takes 10% off the already reduced price. On 100, the first leaves 80, and the second takes 8 more, leaving 72. That is 28% off in total, not 30%. The table shows each step.',
      'Working backwards divides instead of adding. A sale price of 60 after 25% off came from 60 / 0.75 = 80. Everything runs on this page; nothing is sent anywhere.',
    ],
    steps: [
      'Choose "Price after discount" or "Price before discount".',
      'Enter the price and the discount. For a stacked offer, fill in the second and third discount too.',
      'Pick your currency if the amounts should show it.',
      'Read the price to pay, the saving and the total discount.',
    ],
    tips: [
      'The order of stacked discounts does not change the result. 10% then 20% and 20% then 10% both end at 72 on 100.',
      'A discount and a coupon worth a fixed amount do not stack the same way. Take the percentage first, then subtract the fixed amount, unless the shop says otherwise.',
      'Sales tax is usually added after the discount. Work out the sale price here, then add tax to that.',
    ],
    faqs: [
      {
        q: 'How do I calculate a discount?',
        a: 'Multiply the price by the percentage and divide by 100 to get the amount off, then subtract it. 30% off 50 is 15 off, so you pay 35.',
      },
      {
        q: 'Do two discounts add up?',
        a: 'No. The second is taken off the price after the first, so 20% then 10% is 28% off, not 30%. To find the total, multiply what each one leaves: 0.8 × 0.9 = 0.72, so you pay 72% and save 28%.',
      },
      {
        q: 'How do I find the original price from a sale price?',
        a: 'Divide the sale price by what is left after the discount. After 25% off you pay 75%, so a sale price of 60 came from 60 / 0.75 = 80. Adding 25% to 60 gives 75, which is wrong.',
      },
      {
        q: 'Is 50% off twice the same as free?',
        a: 'No. 50% off 100 leaves 50, and 50% off that leaves 25. Two halves off is 75% off in total.',
      },
    ],
  },
  article: {
    heading: 'What a stacked discount is really worth',
    paragraphs: [
      'A coat costs 100. The shop has 20% off everything, and your loyalty card takes a further 10% at the till. Most people add the two and expect to pay 70. You pay 72. The first discount takes 20 off and leaves 80. The second discount is 10% of 80, which is 8, and leaves 72. Your total saving is 28, or 28% of the original price.',
      'The quick way to see this is to multiply what each discount leaves. 20% off leaves 0.8 of the price. 10% off leaves 0.9. Together they leave 0.8 × 0.9 = 0.72, so you pay 72%. Three discounts work the same way: 20%, 10% and 5% leave 0.8 × 0.9 × 0.95 = 0.684, which is 31.6% off, not 35%. The order does not matter, because multiplication gives the same answer in any order.',
      'Shops know that people add discounts in their heads. "Up to 50% off, plus an extra 20%" sounds like 70% off. It is 60% off at best: 0.5 × 0.8 = 0.4. The calculator puts the added-up figure next to the real one, so the difference is plain.',
      'Working back from a sale price is the other common question. A label says 60, reduced by 25%. The original was not 60 plus 25%, which is 75. After a 25% discount you pay 75% of the original, so the original is 60 / 0.75 = 80. The "Price before discount" mode does this division.',
      'A saving is only real if you would have bought the item anyway. Comparing the sale price with what other shops charge is a better test than comparing it with the crossed-out price, which can be set high on purpose.',
      'This calculator handles percentage discounts, up to three in a row, and the reverse sum for one discount. It does not handle fixed-amount coupons, buy-one-get-one offers or tax. Amounts are shown to the currency’s usual decimals, so a result like 71.995 shows as 72.00.',
    ],
  },
};

export default copy;
