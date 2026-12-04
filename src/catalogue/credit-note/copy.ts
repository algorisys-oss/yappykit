import type { ToolCopy } from '../types';

/** Credit Note: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Credit Note Generator: Free PDF Credit Notes | YappyKit',
  seoDescription:
    'Make a credit note for a refund, a return or an invoice correction. It names the original invoice, lists what is credited with tax per rate, and saves as a PDF.',
  heroTitle: 'Credit Note',
  heroNote:
    'Cancel or reduce an invoice you already sent. Name the original invoice, list what you are crediting, and download a credit note.',
  content: {
    howItWorks: [
      'A credit note reduces what a customer owes, or records money you owe them back. It is the usual way to correct an invoice that has already been sent, because the original invoice stays in your records unchanged and the credit note sits beside it.',
      'This page prints the credit note number, the date, the original invoice number and the reason, then the lines being credited, the tax per rate and the total credit. Amounts are entered as positive numbers; the title and "Total credit" make clear they are credits.',
      'All sums run in whole cents, and the PDF is written by pdf-lib in a background worker in this tab. Nothing is uploaded.',
    ],
    steps: [
      'Fill in your details and the customer\'s.',
      'Type the original invoice number and a short reason.',
      'Add the lines you are crediting, with the same prices and tax rates as the invoice.',
      'Download the PDF or print it, and send it to the customer.',
    ],
    tips: [
      'Credit at the same tax rate the invoice charged, so the tax you reverse matches the tax you collected.',
      'For a partial credit, enter only the part being credited, such as 2 of the 10 units returned.',
      'Use its own numbering series, such as CN-001, so credit notes are easy to find in your books.',
      'If the whole invoice was wrong, credit all of it and send a new, correct invoice. Accountants find that easier to follow than many small corrections.',
    ],
    faqs: [
      {
        q: 'Why not just edit the original invoice?',
        a: 'Once an invoice has been sent and recorded, many tax systems expect it to stay as issued. A credit note corrects it while keeping a clear trail. Whether you must use one depends on your country\'s rules, so check them.',
      },
      {
        q: 'Should the amounts be negative?',
        a: 'Conventions differ. This page takes positive amounts and labels the document a credit note with a "Total credit", which is how many businesses present them. If your accounting software imports credit notes, it records the amount as a credit itself.',
      },
      {
        q: 'Does a credit note mean I have to refund the money?',
        a: 'Not always. The credit can be refunded, or taken off the customer\'s next invoice, or set against a balance they owe. Say which in the Terms box so the customer knows what to expect.',
      },
    ],
  },
  article: {
    heading: 'A worked credit note: returned goods on a US order with sales tax',
    paragraphs: [
      'Take a small online shop in New York that sold a customer 12 ceramic mugs at 18.00 each on invoice INV-042. The invoice charged 8.875% sales tax, the combined rate for New York City. Three mugs arrived broken, and the shop agrees to credit them. The shop does not edit INV-042; it issues a credit note that points at it.',
      'The shop types INV-042 as the original invoice number and "Three mugs arrived broken" as the reason. The one line is "Ceramic mug, returned broken": 3 at 18.00, which is 54.00, with a tax rate of 8.875. Rates with three decimals are entered as written, so 8.875 means exactly 8.875%.',
      'The tax row reads "Sales tax 8.875% on 54.00". 54.00 times 8.875% is 4.7925, which rounds to 4.79. The total credit is 58.79. On the original invoice, 12 mugs came to 216.00 and the tax to exactly 19.17. The credit takes off exactly the three mugs\' share, and the shop\'s books show the invoice and the credit note side by side.',
      'The Terms box says what happens next: "This credit will be refunded to the original card within 5 working days." If the customer were a regular trade buyer, the shop could instead write that the credit will be taken off the next invoice. A credit note without that sentence leaves the customer guessing, which is the most common reason they write back.',
      'The page has limits. It does not know your country\'s rules on credit notes, such as whether a credit note must repeat details from the original invoice or be issued within a time limit. It does not look up the original invoice, because it keeps no record of anything you make, so the number you type is printed as written. The downloaded PDF prints Western European characters only and names any character it would replace; Print keeps them all.',
    ],
  },
};

export default copy;
