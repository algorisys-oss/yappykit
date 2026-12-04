import type { ToolCopy } from '../types';

/** Invoice Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Free Invoice Generator: Make a PDF Invoice in Your Browser | YappyKit',
  seoDescription:
    'Fill in your details, your customer and the items, and download a clean PDF invoice. Tax per rate, exact totals, any currency. Nothing is uploaded.',
  heroTitle: 'Invoice Generator',
  heroNote:
    'Type your details, your customer and what you are charging for. The preview updates as you type, and Download PDF saves an invoice ready to send.',
  content: {
    howItWorks: [
      'Each line is quantity times unit price, less any discount. Prices are taken as excluding tax. The tax for each line comes from its own rate, so one invoice can mix a 20% item and a 5% item.',
      'Amounts are kept in whole cents (or pence, or paise) from the moment you type them, so the totals add up exactly. Tax is rounded half away from zero. You choose whether it is rounded once per tax rate on the total, or on each line and then added up.',
      'The PDF is written in this tab with pdf-lib, in a background worker so the page stays responsive. It uses the fonts built into every PDF reader, so the file is small. Nothing you type is uploaded.',
    ],
    steps: [
      'Fill in your business name and details, then your customer.',
      'Add a line for each item: a description, the quantity, the unit price and the tax rate.',
      'Pick the currency and write the name of your tax, such as VAT or GST.',
      'Check the preview, then press Download PDF, or Print to print the preview.',
    ],
    tips: [
      'Use a number that never repeats, such as INV-2026-014. Many tax offices expect invoice numbers to run in one unbroken sequence.',
      'Tick "Remember my details on this device" to keep your own name, address and bank details for next month. Your customers and items are never stored.',
      'A quantity can have decimals, so 7.5 hours at 60.00 works as one line.',
      'If a name uses letters outside Western European Latin, use Print and then Save as PDF in the print dialog. That keeps every character.',
    ],
    faqs: [
      {
        q: 'What does an invoice need to show?',
        a: 'It differs by country, and this page does not give tax or legal advice. Most invoices carry a unique number, the date, both parties\' names and addresses, what was supplied, the amounts and any tax. Many countries also want a tax registration number on the invoice. Check your own tax office\'s rules before you send one.',
      },
      {
        q: 'Should tax be rounded per line or on the total?',
        a: 'Both methods are in use and they can differ by a cent. Rounding once per rate on the total is the default here, because most accounting software does it that way. If your software rounds each line, pick "On each line" so the invoice matches your books.',
      },
      {
        q: 'Why does my PDF show INR instead of the rupee sign?',
        a: 'The PDF uses the fonts built into every PDF reader, and those fonts have no rupee sign or won sign. Rather than print a broken character, the PDF writes the currency code. Print uses your device\'s fonts and keeps the symbol.',
      },
      {
        q: 'Is my invoice stored or uploaded anywhere?',
        a: 'No. The invoice is made in your browser and saved straight to your device. Your own details are kept in this browser\'s storage only if you tick the box, and Forget my details removes them.',
      },
    ],
  },
  article: {
    heading: 'Working through one invoice: a designer billing a mixed job in pounds',
    paragraphs: [
      'Take a freelance designer in the UK who is VAT registered. She has done a logo, three rounds of edits and some printed business cards for a client. The logo is a fixed 600.00. The edits are 7.5 hours at 48.00 an hour. The cards are 250 at 0.18 each, with a 10% discount she agreed for a repeat customer. Everything is charged at the standard 20% VAT rate.',
      'She types three lines. The logo line is 1 at 600.00, so its amount is 600.00. The edits line is 7.5 at 48.00, which is 360.00 exactly. The cards line is 250 at 0.18, which is 45.00 before the discount; 10% off is 4.50, so its amount is 40.50. The preview shows "Before discounts 1,005.00", "Discounts -4.50" and "Subtotal 1,000.50".',
      'With every line at 20%, the tax section has one row: "VAT 20% on 1,000.50", which is 200.10. The amount due is 1,200.60. If one line had been zero rated, the tax section would show two rows, one per rate, each with the amount it applies to. That breakdown is what an accountant or a tax inspector looks for when they check an invoice, so it is always printed.',
      'Rounding is where hand-made invoices go wrong. Suppose three items each cost 0.10 at 15% tax. Each line\'s tax is 0.015. Rounded once on the total, the tax is 15% of 0.30, which is 0.045, rounded to 0.05. Rounded on each line, it is 0.02 three times, which is 0.06. Neither is wrong. This page lets you pick, does the sum in whole pence so no floating point error creeps in, and prints the method\'s result exactly.',
      'This tool has limits, and they are worth knowing. It does not give tax advice, and what an invoice must contain is set by each country: some want specific wording, a tax number, or an electronic format such as an e-invoice that a PDF does not replace. Prices are always entered before tax. The downloaded PDF can only print Western European characters, and the page tells you which characters it would replace before you save. It does not number invoices for you or keep a record of the ones you have sent, so keep your own copy of each one.',
    ],
  },
};

export default copy;
