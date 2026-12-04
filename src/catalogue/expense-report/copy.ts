import type { ToolCopy } from '../types';

/** Expense Report: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Expense Report Template: Free PDF Expense Claims | YappyKit',
  seoDescription:
    'Make an expense report to claim money back from your employer. List each cost with its date and category, add the approver, and save the total to reimburse as a PDF.',
  heroTitle: 'Expense Report',
  heroNote:
    'Claim back what you spent for work. List each cost with its date and category, name who approves it, and download a report with the total to reimburse.',
  content: {
    howItWorks: [
      'An expense report is what an employee hands to their employer to be paid back for money spent on work: a train ticket, a hotel night, a client lunch. Each line says when the money was spent, what kind of cost it was and how much, so the finance team can check it against the receipts and the expense policy.',
      'This page prints the report number, the date you submit it, the period it covers and who approves it, then your details beside your employer\'s, then one row per cost with its date, category, description, quantity and cost. Under the rows it adds up the total to reimburse, and it prints your bank details if you fill them in.',
      'All sums run in whole cents, and the PDF is written by pdf-lib in a background worker in this tab. Nothing you type is uploaded.',
    ],
    steps: [
      'Fill in your name and details. They print under "Employee".',
      'Fill in your employer, and the period and approver if your company asks for them.',
      'Add each cost with its date, a category and a short description.',
      'Type the cost as the receipt shows it. For mileage, put the distance in Quantity and the rate in Cost.',
      'Download the PDF or print it, and send it with your receipts.',
    ],
    tips: [
      'Write the description the way the finance team will search for it, such as "Train, Leeds to London, client visit for Acme".',
      'Number your reports in a series, such as EXP-001, so a question about one claim can name it.',
      'Keep each report to one period, such as one month or one trip. A mixed report is harder to approve.',
      'Check the policy for a mileage rate before you claim it. The page multiplies whatever rate you type.',
    ],
    faqs: [
      {
        q: 'Does this page tell me what I can claim?',
        a: 'No. What your employer pays back, and what proof it needs, is set by its own expense policy. The page adds up the costs you list and prints them clearly. It does not judge any line.',
      },
      {
        q: 'What do I do about tax on a receipt?',
        a: 'Type the cost as the receipt shows it and leave the tax box blank, unless your employer asks you to show tax on its own line. Whether that tax can be reclaimed is a question for your employer\'s finance team.',
      },
      {
        q: 'How do I claim mileage?',
        a: 'Pick Mileage as the category, put the distance in Quantity and the rate per mile or kilometre in Cost. 120 miles at 0.45 is 54.00.',
      },
      {
        q: 'Are my details saved?',
        a: 'Only if you tick "Remember my details on this device". Then your name, address, currency and bank details are kept in this browser\'s storage. Employers and costs are never kept, and "Forget my details" removes the rest.',
      },
    ],
  },
  article: {
    heading: 'A worked expense report: a consultant\'s two-day client visit',
    paragraphs: [
      'A consultant in New York spends two days at a client site in Boston at the start of November. She pays for the train there and back on her own card, buys lunch for the client on the second day, and drives 18 miles from the station to the site and back. Her firm pays these back once a month, from a report her manager approves.',
      'She types her name and address in her details, which print under "Employee", and her firm in the Employer box, which prints under "Submitted to". The report number is EXP-011, the period is "November 2026" and "Approved by" holds her manager\'s name. The payment details box holds the account the firm should pay into.',
      'The lines are "Train, New York to Boston, return" dated 3 Nov under Travel at 86.40, "Lunch with the client team" dated 4 Nov under Meals at 42.15, and the drive dated 4 Nov under Mileage with 18 in Quantity and 0.70 in Cost, which is 12.60. The total to reimburse is 86.40 plus 42.15 plus 12.60, which is 141.15. She leaves the tax boxes blank, because her firm wants each cost as paid.',
      'Her manager checks each line against the receipts she attaches and against the firm\'s policy, then approves it. Finance pays 141.15 into the account on the report. If a line is refused, such as a lunch over the policy limit, she changes that line on the page and downloads the report again with a new total.',
      'The page has limits. It does not know your employer\'s policy, limits or mileage rate, and it gives no tax advice. It does not read receipts, store them or attach them to the PDF, so send them separately. It makes the document and keeps no record of it. The downloaded PDF prints Western European characters only and names any character it would replace; Print keeps them all.',
    ],
  },
};

export default copy;
