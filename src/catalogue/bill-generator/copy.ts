import type { ToolCopy } from '../types';

/** Bill Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Bill Generator: Make a Simple Bill PDF Online, Free | YappyKit',
  seoDescription:
    'Make a simple bill for a shop, a service or a repair job: items, quantities, prices and tax such as GST, with exact totals. Download a PDF. Nothing is uploaded.',
  heroTitle: 'Bill Generator',
  heroNote:
    'A plain bill for goods or a service: what was supplied, the quantities, the prices and the total. Fill it in, check the preview and save it.',
  content: {
    howItWorks: [
      'A bill is the everyday name for a request to pay, used by shops, restaurants, repair services and tradespeople. This page lays one out with a bill number, the date, your details and the customer\'s, a line for each item and the total.',
      'Each line is quantity times unit price, less any discount, before tax. If you charge a tax such as GST or VAT, it is worked out per rate and shown as its own row. Every sum runs in whole paise, cents or pence, so the total is exact.',
      'The PDF is made in your browser by pdf-lib in a background worker. Nothing you type leaves the device.',
    ],
    steps: [
      'Fill in your shop or business name and the customer.',
      'Add the items: description, quantity, unit price and tax rate.',
      'Pick the currency and name the tax, such as GST.',
      'Download the PDF or print the bill.',
    ],
    tips: [
      'For a GST bill in India, the tax name "GST" prints one row per rate. If you need CGST and SGST shown separately, write them as two lines, or check what your accountant expects.',
      'The PDF writes "INR" before amounts, because its built-in fonts have no rupee sign. Print uses your device\'s fonts and keeps the symbol.',
      'Tick "Remember my details" so your shop name, address and terms are filled in next time.',
      'Use the Notes box for a thank-you line or your opening hours.',
    ],
    faqs: [
      {
        q: 'Is a bill the same as an invoice?',
        a: 'In everyday use they often mean the same thing: a document asking to be paid. Some tax systems give "invoice" or "tax invoice" a legal meaning with required contents, while "bill" is informal. If your customer needs a tax invoice, use the Invoice Generator and check your local rules.',
      },
      {
        q: 'Can I show GST on the bill?',
        a: 'Yes. Write GST as the name of the tax and enter the rate on each line, for example 18. The bill shows each rate with the amount it applies to and the tax. What a GST bill must contain is set by the tax law where you trade, so check it.',
      },
      {
        q: 'Does this work for a restaurant bill?',
        a: 'It works for any list of items with prices. A restaurant that needs a till receipt printed on a thermal printer at the table will be better served by a point-of-sale system; this page makes A4 or Letter pages.',
      },
    ],
  },
  article: {
    heading: 'A worked bill: a phone repair shop charging GST in rupees',
    paragraphs: [
      'Take a phone repair shop in Pune. A customer brings in a phone with a cracked screen and a weak battery. The shop replaces the screen for 2,400.00, the battery for 1,100.00, and sells a screen guard at 250.00. In this example, every item is charged at 18% GST. GST rates depend on the goods and services, so the shop\'s accountant decides the real rates; the arithmetic is what this example shows.',
      'The shop types three lines with a quantity of 1 each, picks Indian rupee as the currency and writes "GST" as the name of the tax. The subtotal is 3,750.00. With every line at 18%, the tax section has one row, "GST 18% on 3,750.00", which is 675.00. The total is 4,425.00. On screen, amounts show with the rupee sign and Indian grouping, so a larger bill reads 1,25,000.00 rather than 125,000.00.',
      'The downloaded PDF writes "INR 4,425.00" instead of using the rupee sign. That is not a bug: the PDF uses the fonts built into every PDF reader, and they have no rupee sign. The page says so above the preview. If the shop wants the symbol on paper, Print uses the device\'s fonts and keeps it, and Save as PDF in the print dialog gives a file that keeps it too.',
      'Suppose the customer gets 10% off the screen guard. The shop types 10 in that line\'s discount box. The line drops from 250.00 to 225.00, the bill adds "Before discounts" and "Discounts" rows above the subtotal, and the GST is worked out on the discounted amount. The tax is rounded to the paisa, half away from zero.',
      'A few limits apply. The page does not know the GST rules or any other tax law, so it cannot tell you which rate applies, whether CGST and SGST must be shown apart, or what a valid tax invoice must contain. It does not number bills for you and keeps no copy. Prices are entered before tax. The PDF prints Western European characters only and names any character it would replace; Print keeps them all.',
    ],
  },
};

export default copy;
