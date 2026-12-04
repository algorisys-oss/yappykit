import type { ToolCopy } from '../types';

/** Quote / Estimate Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Quote and Estimate Generator: Free PDF Quotes | YappyKit',
  seoDescription:
    'Make a price quote or estimate with a valid-until date, line items, discounts and tax, and download it as a PDF. Made in your browser; nothing is uploaded.',
  heroTitle: 'Quote / Estimate Generator',
  heroNote:
    'List the work or goods you are offering, set how long the price holds, and download a quote your customer can say yes to.',
  content: {
    howItWorks: [
      'A quote is a price offered before the work starts. This page lays it out like an invoice, with a quote number, the date, a "Valid until" date and a quoted total, so the customer can compare it line by line with the invoice that follows.',
      'Each line is quantity times unit price, less any discount, before tax. Tax is worked out per rate and shown as its own row for each rate. All the sums run in whole cents, so the total is exact.',
      'The PDF is written in your browser by pdf-lib in a background worker. Nothing you type leaves the device.',
    ],
    steps: [
      'Fill in your details and the customer you are quoting for.',
      'Set the "Valid until" date. It starts 30 days from today.',
      'Add the items with quantity, unit price, any discount and the tax rate.',
      'Check the preview and press Download PDF, or Print.',
    ],
    tips: [
      'Give each quote its own number, such as Q-2026-031. When the customer accepts, put that number in the invoice notes so both documents point at each other.',
      'Use the discount column for a one-off reduction on a line, so the customer sees the full price and what they saved.',
      'Write what is not included in the Terms box, such as travel or materials. Most quote disputes are about what was left out.',
      'The Terms box starts with a sentence about the valid-until date. Change it to your own wording.',
    ],
    faqs: [
      {
        q: 'What is the difference between a quote and an estimate?',
        a: 'People use the words loosely, but usually a quote is a fixed price for the work described, and an estimate is a best guess that may change. Whether either one binds you depends on your country\'s law and your wording, so this page does not decide that for you. Say which one you mean in the Terms box.',
      },
      {
        q: 'Can I turn a quote into an invoice?',
        a: 'Not with one button, because the page keeps nothing about your customers or items. Tick "Remember my details" so your own details carry over, then open the Invoice Generator and type the accepted items again.',
      },
      {
        q: 'Does the quote include tax?',
        a: 'Prices are entered before tax, and the tax is added per rate below the subtotal. If you quote to consumers in a country where prices must be shown including tax, check the local rules before you send it.',
      },
    ],
  },
  article: {
    heading: 'A worked quote: a kitchen fitter pricing a small job in dollars',
    paragraphs: [
      'Picture a kitchen fitter in Texas asked to price a small refit. The job is two days of labor at 450.00 a day, one countertop at 620.00, and 14 cabinet handles at 6.50 each. The customer is a repeat client, so the fitter offers 10% off the labor. The fitter charges 8.25% sales tax on the materials, and in this example labor is not taxed. Whether labor is taxable differs by state and by job, so treat this as a worked example of the arithmetic, not as advice.',
      'The labor line is 2 at 450.00 with a 10% discount. That is 900.00 before the discount, 90.00 off, and 810.00 after. Its tax rate is left blank, which counts as 0%. The countertop is 1 at 620.00 at 8.25%. The handles are 14 at 6.50, which is 91.00, also at 8.25%. The preview shows "Before discounts 1,611.00", "Discounts -90.00" and "Subtotal 1,521.00".',
      'The tax section then has two rows, one per rate. "Sales tax 8.25% on 711.00" is 58.66, because 711.00 times 8.25% is 58.6575 and that rounds up. "Sales tax 0% on 810.00" is 0.00. Showing the zero row is deliberate: it tells the customer that the labor was considered and is untaxed, rather than forgotten. The quoted total is 1,579.66.',
      'The "Valid until" date matters more than it looks. Material prices move, and a quote that holds forever can bind the fitter to last year\'s countertop price. The page sets it 30 days ahead and adds a sentence to the terms saying so. If the customer accepts on day 40, the fitter can re-quote rather than argue about it.',
      'A few limits apply. This page does not know your local law, so it cannot say whether a quote is binding or what it must contain; your wording in the Terms box does that work. It does not track which quotes were accepted, and it keeps no copy, so save each PDF. Prices are always before tax. The downloaded PDF can print Western European characters only, and the page names any character it would replace; Print keeps them all.',
    ],
  },
};

export default copy;
