import type { ToolCopy } from '../types';

/** VAT Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'VAT Calculator: Add or Remove VAT at Any Rate | YappyKit',
  seoDescription:
    'Add VAT to a net price or take it out of a gross price at any rate, with the net, VAT and gross shown to the cent. Works for GST too. Runs in your browser.',
  heroTitle: 'VAT Calculator',
  heroNote:
    'Say which price you have, with VAT or without it, and the rate. The net price, the VAT and the gross price update as you type, and always add up to the cent.',
  content: {
    howItWorks: [
      'Adding VAT multiplies the net price by the rate: 100 at 20% gives 20 of VAT and a gross price of 120.',
      'Removing VAT divides the gross price by 1 plus the rate: 120 / 1.2 is 100. It does not take the rate off the gross price, because the VAT was worked out on the smaller net price, not on the total.',
      'The figure the calculation produces is rounded to the smallest coin of the currency, half away from zero. The other figure is the difference, so net plus VAT always equals the gross. Everything runs on this page; nothing you type leaves your device.',
    ],
    steps: [
      'Pick the price you have: the price without VAT, or the price with VAT included.',
      'Type the amount.',
      'Type the VAT rate, or tap one of the common rates under it.',
      'Read the net price, the VAT and the gross price, and copy any of them.',
    ],
    tips: [
      'GST in Australia, New Zealand, Canada and India is the same sum as VAT, so the calculator works for it unchanged.',
      'Many goods have a reduced rate. Check which rate applies to your product before you send an invoice.',
      'When an invoice has many lines, work out VAT per line or on the total as your tax office says. The two can differ by a cent or two.',
    ],
    faqs: [
      {
        q: 'Why is removing 20% VAT not the same as taking 20% off?',
        a: 'Because the 20% was charged on the net price, not on the gross. 100 plus 20% is 120. Taking 20% off 120 gives 96, which is wrong. Dividing 120 by 1.2 gives the real net price of 100, and the VAT is 20, which is one sixth of 120.',
      },
      {
        q: 'What is the VAT fraction?',
        a: 'It is the share of a gross price that is VAT: the rate divided by 100 plus the rate. At 20% it is 20 / 120, one sixth. At 5% it is 5 / 105, one twenty-first. The calculator shows it as a percentage under the VAT row.',
      },
      {
        q: 'How is the VAT rounded?',
        a: 'To the smallest coin of the currency you pick: cents for dollars and euros, pence for pounds, whole yen for yen. Halves round away from zero. Your tax office may allow other rounding rules for invoices with many lines.',
      },
      {
        q: 'Which rate should I use?',
        a: 'The one your country charges on what you sell. The buttons are common rates as a shortcut, not a list of countries. Rates change, and many countries have reduced rates for food, books or energy, so check the official source.',
      },
    ],
  },
  article: {
    heading: 'Adding and removing VAT by hand, with worked examples',
    paragraphs: [
      'VAT is charged on the net price, the price before tax. To add it, multiply the net price by the rate as a decimal and add the result. A laptop at 850 net with 20% VAT has 850 × 0.20 = 170 of VAT, so the gross price is 1,020. A quicker way to the same gross is one multiplication: 850 × 1.20 = 1,020.',
      'Removing VAT runs that last step backwards. If 850 × 1.20 gave 1,020, then 1,020 / 1.20 gives 850. This is where people go wrong: 20% of 1,020 is 204, not 170, so subtracting 20% from the gross price leaves 816 and understates the net price by 34. The VAT inside a gross price is always a smaller share than the rate. At 20% it is one sixth of the gross, about 16.67%. At 19% it is 19 / 119, about 15.97%. At 5% it is 5 / 105, about 4.76%.',
      'Rounding needs one decision. A gross price of 10.00 at 19% gives a net price of 10 / 1.19 = 8.4033..., which rounds to 8.40. If the VAT were rounded on its own, 1.5966... would round to 1.60, and here the two still add up. With other amounts they may not: rounding both figures separately can make net plus VAT one cent more or less than the gross. This calculator rounds the figure it works out and takes the other as the difference, so the three numbers always agree, as they must on an invoice.',
      'The same sums work for GST, which Australia and India use, and for sales tax added at the till in the United States. Only the rate changes. Rates also differ inside one country. In the United Kingdom the standard rate is 20% and the reduced rate is 5%. In Germany the standard rate is 19% and the reduced rate is 7%. The preset buttons hold a handful of common rates so you can switch quickly, and any other rate can be typed, including decimals such as 7.7 or 8.1.',
      'The calculator has limits. It knows no country rules, so it cannot tell you which rate applies to a product or whether a sale is exempt or zero-rated. It works on one amount at a time, not on an invoice with many lines, where the tax office may let you round per line or on the total. It rounds half away from zero, which matches most invoices but not every accounting system. For a tax return, check the figures against the rules of your tax office.',
    ],
  },
};

export default copy;
