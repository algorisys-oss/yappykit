import type { ToolCopy } from '../types';

/** Packing Slip: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Packing Slip Generator: Free PDF Packing Slips | YappyKit',
  seoDescription:
    'Make a packing slip to put in a parcel. It lists the ship-to address, the order number and each item with its quantity, with no prices, and saves as a PDF.',
  heroTitle: 'Packing Slip',
  heroNote:
    'List what is in the parcel, without prices. Add the ship-to address and the order number, tick off the items and print the slip.',
  content: {
    howItWorks: [
      'A packing slip travels inside the parcel. The person who opens it checks the contents against the list, so it names each item and how many there are. It leaves prices out on purpose: a parcel can be a gift, and the courier and anyone else along the way has no need to see what it cost.',
      'This page prints the slip number, the date it was packed and shipped, the order number, who packed it and the carrier, then your address beside the ship-to address, then one row per item with its quantity. The form has no price, tax or currency boxes, and the slip has no totals.',
      'The PDF is written by pdf-lib in a background worker in this tab. Nothing you type is uploaded.',
    ],
    steps: [
      'Fill in your business name and return address.',
      'Fill in the recipient and the address the parcel goes to.',
      'Type the order number, and who packed it if you track that.',
      'Add each item and its quantity, in the order they sit in the box.',
      'Download the PDF or print it, fold it and put it in the parcel.',
    ],
    tips: [
      'Copy the item names from the order exactly, with any size or colour, such as "Linen tea towel, blue". The customer matches the slip against what they ordered.',
      'Use the order number from your shop, not a new one, so a missing-item email can be traced in one search.',
      'If an item is out of stock and ships later, list it with a note such as "1 more to follow" rather than leaving it off.',
      'Print two copies: one for the parcel and one for your records, signed by whoever packed it.',
    ],
    faqs: [
      {
        q: 'What is the difference between a packing slip and an invoice?',
        a: 'An invoice asks for payment and shows prices and tax. A packing slip only says what is in the parcel. Many shops send the invoice by email and put the packing slip in the box.',
      },
      {
        q: 'Can I show prices on the slip?',
        a: 'Not on this page: it has no price boxes, because a slip in a parcel is usually better without them. If the customer needs prices, use the invoice or receipt tool, or print both.',
      },
      {
        q: 'Does a blank quantity count?',
        a: 'Yes, as 1. A quantity can also have decimals, such as 2.5 for metres of fabric, up to three decimal places.',
      },
      {
        q: 'Are my details saved?',
        a: 'Only if you tick "Remember my details on this device". Then your name, address and terms are kept in this browser\'s storage. Recipients and items are never kept, and "Forget my details" removes the rest.',
      },
    ],
  },
  article: {
    heading: 'A worked packing slip: a small shop sending a three-item order',
    paragraphs: [
      'A homeware shop sells through its own website and packs orders on a kitchen table. Order #1042 is for three blue linen tea towels, two enamel mugs and one oven glove, going to a customer in Bristol. The shop wants a slip in the box so the customer can check the parcel, and a copy for its own files in case something goes missing.',
      'The shop types its name and return address once and ticks "Remember my details", so tomorrow it only needs the order. The recipient goes in the Recipient box, and the slip prints it under "Ship to". The order number is #1042, "Packed by" is Sam, and the carrier line holds the tracking number from the label. The packed and shipped dates both default to today.',
      'The three lines are "Linen tea towel, blue" with 3, "Enamel mug, white" with 2 and "Oven glove" with 1. The preview shows them in a table with a Quantity column and nothing else: no unit price, no amount and no total. The terms ask the customer to report a missing or damaged item within 7 days, and the note says thank you.',
      'Two weeks later the customer writes that only one mug arrived. The shop opens its copy of the slip for #1042, sees that Sam packed two and signed the copy, and the tracking number shows the parcel was opened at the depot. That is enough to make a claim with the carrier and send the customer a new mug the same day.',
      'The page has limits. It makes one slip at a time and keeps no record of it, so keep your own copy. It does not read orders from your shop, print shipping labels or count stock. It has no total-items line, so count the rows yourself if your carrier asks. The downloaded PDF prints Western European characters only and names any character it would replace; Print keeps them all.',
    ],
  },
};

export default copy;
