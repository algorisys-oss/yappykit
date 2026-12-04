import type { ToolCopy } from '../types';

/** Purchase Order: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Purchase Order Generator: Free PDF Purchase Orders | YappyKit',
  seoDescription:
    'Make a purchase order to send to a supplier. Add a PO number, a delivery address and date, the items and prices, and save it as a PDF made in your browser.',
  heroTitle: 'Purchase Order Generator',
  heroNote:
    'Order goods from a supplier in writing. Give the order a PO number, say where and when to deliver, list what you want and download a PDF.',
  content: {
    howItWorks: [
      'A purchase order is the document a buyer sends to a supplier to place an order. It is the opposite direction from an invoice: you are the one paying, so your details print as "Buyer" and the other party prints as "Supplier".',
      'The page prints the PO number, the order date, the date you need the goods by and the delivery address, then each line with its quantity, unit price and amount. Under the lines it adds up a subtotal, any tax per rate and the order total.',
      'All sums run in whole cents, and the PDF is written by pdf-lib in a background worker in this tab. Nothing you type is uploaded.',
    ],
    steps: [
      'Fill in your business details. They print under "Buyer".',
      'Fill in the supplier\'s name and address in the Supplier box.',
      'Set the PO number, the delivery date and the delivery address.',
      'Add each item with the quantity and the price the supplier quoted.',
      'Download the PDF or print it, and send it to the supplier.',
    ],
    tips: [
      'Use the supplier\'s own product codes in the descriptions, such as "FL-16 Flour, 16 kg sack". It saves them a phone call.',
      'Copy the prices from the supplier\'s quote, so the invoice that comes back can be checked line by line against this order.',
      'Give purchase orders their own numbering series, such as PO-001, and ask suppliers to quote it on their invoice.',
      'If you leave the tax column blank, the order total is before tax. Say so in the notes if the supplier will add tax on the invoice.',
    ],
    faqs: [
      {
        q: 'What is the difference between a purchase order and an invoice?',
        a: 'The buyer sends a purchase order to ask for goods at an agreed price. The supplier sends an invoice afterwards to ask for payment. Many businesses match the two, and the delivery note, before they pay.',
      },
      {
        q: 'Can I leave the prices out?',
        a: 'Yes. A line with no unit price counts as zero, so the order total covers only the lines you priced. If the supplier has not quoted yet, ask for a quote first: an order with prices is the record you check their invoice against.',
      },
      {
        q: 'Is a purchase order a binding contract?',
        a: 'That depends on the law where you trade and on whether the supplier accepts it. This page does not decide that. If it matters for a large order, ask the supplier to confirm in writing, or take advice.',
      },
      {
        q: 'Are my details saved?',
        a: 'Only if you tick "Remember my details on this device". Then your name, address, currency and terms are kept in this browser\'s storage. Suppliers and items are never kept, and "Forget my details" removes the rest.',
      },
    ],
  },
  article: {
    heading: 'A worked purchase order: a bakery restocking flour and baking paper',
    paragraphs: [
      'A bakery in Leeds orders its supplies from a wholesaler once a fortnight. This time it needs 20 sacks of flour at 18.50 each and 6 boxes of baking paper at 9.75 each. The wholesaler sent prices last month, and the bakery wants the order in writing so the invoice can be checked against it.',
      'The bakery types its own name and address under its details, which print as the buyer. The wholesaler goes in the second box, which prints as the supplier. The PO number is PO-014, the next in the bakery\'s series. The delivery date is set to the following Tuesday, and "Deliver to" holds the back entrance of the shop, because the bakery\'s registered address is its accountant\'s office.',
      'The two lines are "Flour, 16 kg sack": 20 at 18.50, which is 370.00, and "Baking paper, box of 500 sheets": 6 at 9.75, which is 58.50. The subtotal is 428.50. The bakery leaves the tax column blank, so the order total of 428.50 is before any tax the wholesaler\'s invoice adds. A note says "Deliveries between 7am and 11am, rear entrance", and the terms ask the supplier to quote PO-014 on the delivery note and the invoice.',
      'When the delivery arrives, the bakery counts the sacks against the order. When the invoice arrives, it checks three things against PO-014: the quantities, the unit prices and the total. If the wholesaler delivered 18 sacks, or charged 19.00 a sack, the purchase order is the written record of what was agreed, and the question can be settled with one email.',
      'The page has limits. It does not send the order, track deliveries or match invoices: it makes the document and keeps no record of it, so keep your own copy. It does not know the rules where you trade on what a purchase order must say or when it becomes binding. The downloaded PDF prints Western European characters only and names any character it would replace; Print keeps them all.',
    ],
  },
};

export default copy;
