import type { ToolCopy } from '../types';

/** Receipt Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Receipt Generator: Make a Payment Receipt PDF Free | YappyKit',
  seoDescription:
    'Write a receipt for a payment you received: who paid, when, how, and for what. Download it as a PDF or print it. Made in your browser; nothing is uploaded.',
  heroTitle: 'Receipt Generator',
  heroNote:
    'Record a payment you have received. Add what it was for, the date it was paid and how, and hand the payer a clean receipt.',
  content: {
    howItWorks: [
      'A receipt confirms that money changed hands. This page prints the receipt number, the date it was paid, the payment method and, if you want, the invoice it settles, above a list of what was paid for and the total paid.',
      'Lines work as on an invoice: quantity times unit price, less any discount, with tax per rate if the sale carried a tax such as VAT or GST. Sums run in whole cents, so they are exact.',
      'The PDF is written by pdf-lib in a background worker in this tab. Nothing you type is uploaded.',
    ],
    steps: [
      'Fill in your details and the name of the person or business who paid.',
      'Set the date it was paid and pick the payment method.',
      'Add what the payment was for, with quantities and prices.',
      'Download the PDF or print it, and give it to the payer.',
    ],
    tips: [
      'If the payment settles an invoice, put the invoice number in "For invoice". The payer can then match the two.',
      'For a part payment, add a line such as "Part payment of INV-014" with the amount received, so the receipt shows only what was paid.',
      'Keep your own copy. This page stores no record of the receipts you make.',
      'Use Print on a phone to send the receipt straight to a nearby printer or to save it as a PDF.',
    ],
    faqs: [
      {
        q: 'What is the difference between a receipt and an invoice?',
        a: 'An invoice asks for payment. A receipt confirms payment was made. A business often sends an invoice first and a receipt when the money arrives, though a shop usually gives only a receipt.',
      },
      {
        q: 'Does a receipt need to show tax?',
        a: 'It depends on the country and on whether you are registered for a tax such as VAT or GST. Some countries require a tax receipt with particular details. This page shows tax per rate if you enter one, but it cannot tell you what your receipt must contain, so check your local rules.',
      },
      {
        q: 'Can I make a receipt for a cash payment?',
        a: 'Yes. Pick Cash as the payment method. The list also has card, bank transfer, cheque, mobile payment and other.',
      },
    ],
  },
  article: {
    heading: 'A worked receipt: a tutor confirming a term paid in cash',
    paragraphs: [
      'Picture a private music tutor who is paid in cash at the start of each term. A parent hands over 240.00 for eight lessons at 30.00 each. The parent wants proof of payment, partly for their own records and partly because their employer\'s childcare scheme reimburses lessons against a receipt. The tutor is not registered for any sales tax.',
      'The tutor fills in their name and address under Your details, and the parent\'s name under the payer. The date paid is today, which the page fills in. The payment method is Cash. There is no invoice for this payment, so "For invoice" stays empty, and the page leaves it off the printed receipt.',
      'There is one line: "Piano lessons, spring term" with a quantity of 8 and a unit price of 30.00. The tax rate is blank, so it counts as 0% and no tax row is printed. The preview shows a subtotal of 240.00 and "Total paid 240.00" in bold at the bottom. The tutor downloads the PDF and emails it, or presses Print to hand over a paper copy.',
      'Now suppose the parent pays only half on the day. The tutor changes the line to 4 lessons, or writes "Part payment for spring term" with a quantity of 1 at 120.00. Either way, the receipt states what was received, not what is owed. A receipt that shows the full term when only half was paid is a common source of later disputes.',
      'This page has limits. It does not know your country\'s rules on receipts or tax, so it cannot say what yours must show or whether you must keep copies for a set number of years. It keeps no record of what you issue, so save each one. The downloaded PDF prints Western European characters only; the page names any character it would replace, and Print keeps them all.',
    ],
  },
};

export default copy;
