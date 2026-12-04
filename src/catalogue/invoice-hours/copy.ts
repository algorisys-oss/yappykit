import type { ToolCopy } from '../types';

/** Timesheet to Invoice: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Timesheet to Invoice: Bill Hours x Rate as a PDF | YappyKit',
  seoDescription:
    'Turn hours worked into an invoice. Add each day with its hours and hourly rate, and get the amount for every line, tax per rate and the amount due as a PDF.',
  heroTitle: 'Timesheet to Invoice',
  heroNote:
    'Bill by the hour. Add each piece of work with its date, the hours and your rate, and download an invoice with the amount due.',
  content: {
    howItWorks: [
      'Freelancers and contractors who bill by the hour send an invoice built from a timesheet: each row is a date, what was done, the hours and the rate. This page lays the invoice out that way, with Date, Hours and Hourly rate columns in place of the usual quantity and unit price.',
      'Each line\'s amount is the hours times the rate, rounded once to the cent. Under the lines the page adds a subtotal, the tax at each rate you use and the amount due, and it prints your payment details if you fill them in.',
      'Hours are decimals, up to three places, so 1 hour 30 minutes is 1.5 and 20 minutes is 0.333. All sums run in whole cents, and the PDF is written by pdf-lib in a background worker in this tab. Nothing you type is uploaded.',
    ],
    steps: [
      'Fill in your details and the client\'s.',
      'Check the invoice number, the invoice date and the due date.',
      'Add a line for each day or task, with its date, the hours and your hourly rate.',
      'Add a tax rate on each line if you charge tax.',
      'Download the PDF or print it, and send it to the client.',
    ],
    tips: [
      'Convert minutes before you type them: 15 minutes is 0.25, 45 minutes is 0.75. Typing 1.30 for an hour and a half bills 1.3 hours.',
      'Describe the work, not just the date, such as "Homepage layout, two rounds of changes". The client approves faster when they can see what the hours bought.',
      'If you bill different rates, such as design and meetings, put each on its own line with its own rate.',
      'Send it on the same day each week or month, so the client\'s accounts team expects it.',
    ],
    faqs: [
      {
        q: 'How do I enter minutes?',
        a: 'As a fraction of an hour. 30 minutes is 0.5, 45 minutes is 0.75 and 10 minutes is about 0.167. The hours box takes three decimals at most.',
      },
      {
        q: 'Is this different from the invoice generator?',
        a: 'The sums and the PDF are the same. This page names the columns Hours and Hourly rate and adds a date to every line, so the invoice reads like the timesheet it came from.',
      },
      {
        q: 'Can I bill a fixed fee on the same invoice?',
        a: 'Yes. Put 1 in Hours and the fee in Hourly rate, and say "fixed fee" in the description. The column headings stay as they are, so the description is where you explain it.',
      },
      {
        q: 'Are my details saved?',
        a: 'Only if you tick "Remember my details on this device". Then your name, address, currency, tax name, terms and payment details are kept in this browser\'s storage. Clients and lines are never kept, and "Forget my details" removes the rest.',
      },
    ],
  },
  article: {
    heading: 'A worked hourly invoice: a web developer\'s November for a dental practice',
    paragraphs: [
      'A web developer looks after the website of a dental practice and bills it monthly at 80.00 an hour. In November she logged three pieces of work in her timesheet: website updates on 2 November, a support call on 9 November and a new booking page on 16 November. She wants an invoice that matches the timesheet line for line.',
      'She fills in her own details once and ticks "Remember my details", so next month the invoice starts with them. The practice goes in the Client box and prints under "Bill to". The invoice number is INV-021, the invoice date is 30 November and the due date is 30 days later.',
      'The lines are "Website updates" on 2 Nov at 2.5 hours, which is 200.00; "Support call" on 9 Nov at 0.75 hours, which is 60.00; and "Online booking page" on 16 Nov at 4 hours, which is 320.00. The subtotal is 580.00. She is not registered for sales tax, so she leaves the tax boxes blank and the amount due is 580.00. Her bank details go in the payment box.',
      'The practice manager compares the invoice with the timesheet the developer shares each month. Because each line has its date and its hours, she can find the support call on 9 November and see that 45 minutes became 0.75 hours. She approves it without a reply, and the invoice is paid inside the 30 days.',
      'The page has limits. It does not track time or import a timesheet, so you type the hours yourself. It takes hours as decimals, not as hours and minutes. It does not know the rules where you trade on what an invoice must show, or whether you must charge tax. It keeps no record of the invoice, so keep your own copy. The downloaded PDF prints Western European characters only and names any character it would replace; Print keeps them all.',
    ],
  },
};

export default copy;
