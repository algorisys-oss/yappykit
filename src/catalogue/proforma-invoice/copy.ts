import type { ToolCopy } from '../types';

/** Proforma Invoice: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Proforma Invoice Generator: Free PDF Proforma | YappyKit',
  seoDescription:
    'Make a proforma invoice for an advance payment, a customs declaration or a buyer\'s approval, and download it as a PDF. Made in your browser; nothing is uploaded.',
  heroTitle: 'Proforma Invoice',
  heroNote:
    'Set out the goods or work, the prices and the terms before the sale. The page marks it clearly as a proforma, not a tax invoice.',
  content: {
    howItWorks: [
      'A proforma invoice looks like an invoice but comes before the sale. It tells the buyer exactly what they will be charged, so they can approve it, arrange payment in advance, or apply for an import licence or a letter of credit.',
      'This page prints "This is a proforma invoice, not a tax invoice" under the heading, adds a "Valid until" date, and lays out the lines, the tax per rate and the total like an invoice. Sums run in whole cents, so they are exact.',
      'The PDF is made by pdf-lib in a background worker in this tab. Nothing you type is sent anywhere.',
    ],
    steps: [
      'Fill in your details and the buyer\'s.',
      'Add each item with its quantity, unit price and tax rate.',
      'Set how long the prices hold, and write your payment terms.',
      'Check the preview and download the PDF, or print it.',
    ],
    tips: [
      'Use a numbering series of its own, such as PF-001, so a proforma is never mistaken for an invoice in your records.',
      'For goods crossing a border, put the country of origin and the commodity code in each line\'s description if the buyer asks for them.',
      'When the sale goes ahead, issue a real invoice from the Invoice Generator and mention the proforma number in its notes.',
      'Put your bank details in Payment details if you want payment before you ship.',
    ],
    faqs: [
      {
        q: 'Is a proforma invoice a tax invoice?',
        a: 'In most countries it is not. It records an offer, not a sale, so it is usually not entered in your sales ledger and the buyer usually cannot reclaim tax on it. The rules differ by country, so check them before you rely on a proforma for anything official.',
      },
      {
        q: 'When would I send one?',
        a: 'Common reasons are asking for payment before you start or ship, giving a buyer a document to approve internally, and supplying the value of goods for customs or an import licence. In each case a real invoice follows the sale.',
      },
      {
        q: 'Can I remove the "not a tax invoice" line?',
        a: 'Not on this page, because that line is what makes it a proforma. If you need a document without it, use the Invoice Generator or the Quote Generator instead.',
      },
    ],
  },
  article: {
    heading: 'A worked proforma: an exporter asking for payment before shipping',
    paragraphs: [
      'Take a small coffee roaster in Portugal selling to a cafe in Norway. The cafe orders 40 kilograms of roasted beans at 18.50 a kilo and 200 paper bags at 0.35 each. The roaster wants payment before the parcel leaves, and the cafe\'s bank wants a document stating the value of the order. A proforma invoice does both jobs.',
      'The roaster types two lines in euros. Beans: 40 at 18.50, which is 740.00. Bags: 200 at 0.35, which is 70.00. The subtotal is 810.00. Goods exported from the EU to a country outside it are usually sold free of VAT, so the roaster leaves the tax rates blank; that is a common treatment, not advice, and the roaster\'s accountant has the last word. The preview shows a total of 810.00, with no tax rows because no line has a rate.',
      'Under the heading, the page prints "This is a proforma invoice, not a tax invoice." The "Valid until" date starts 30 days ahead, so the price does not hold forever if the cafe is slow to pay. The roaster writes the bank details in Payment details and adds a line to Terms: goods ship within three working days of payment.',
      'When the money arrives, the roaster ships and issues a real invoice with its own number from the invoice sequence, and notes the proforma number on it. The proforma stays as the record of what was offered. The customs paperwork that goes with the parcel is a separate document, and its contents are set by the countries involved.',
      'The limits are the same as for the other documents here. The page does not know your country\'s rules, so it cannot tell you whether a proforma is enough for a given purpose. It keeps no record of what you send. Prices are entered before tax. The downloaded PDF prints Western European characters only and names any it would replace; Print keeps every character.',
    ],
  },
};

export default copy;
