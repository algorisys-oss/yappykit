import type { ToolCopy } from '../types';

/** Freelance Rate Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Freelance Rate Calculator: Hourly and Day Rate from Your Goal | YappyKit',
  seoDescription:
    'Work out the hourly and day rate you need to charge as a freelancer, from the income you want to keep, your business costs, your tax share, billable hours and time off.',
  heroTitle: 'Freelance Rate Calculator',
  heroNote:
    'Start from the income you want to take home. Add your costs, tax and the hours a client will really pay for, and the calculator gives the hourly and day rate that gets you there.',
  content: {
    howItWorks: [
      'The calculator works backwards from what you want to keep. Tax is a share of profit, so the profit you need is your take-home pay divided by (1 − tax share). Your yearly business costs come on top of that. The sum is what you have to invoice in a year.',
      'That sum is earned only in billable hours. The calculator multiplies your billable hours per week by the weeks you work, which is 52 less your weeks off. The hourly rate is the yearly invoice total divided by those hours. The day rate is the hourly rate times the hours in a billed day.',
      'Everything is worked out on this page, and nothing you type leaves your device.',
    ],
    steps: [
      'Enter the take-home pay you want per year, after tax and costs.',
      'Enter your yearly business costs and the rough share of profit you pay in tax.',
      'Enter your billable hours per week and the weeks you will not bill in a year.',
      'Read the hourly and day rate you need, and where the money goes.',
    ],
    tips: [
      'Be honest about billable hours. Sales, admin, invoicing and learning take time that no client pays for. Many freelancers bill 20 to 30 hours in a 40-hour week.',
      'Count every week off: holidays, public holidays, sick days and gaps between projects. Six to ten weeks is common.',
      'Include what an employer would pay for you: pension, health cover, equipment and insurance belong in business costs.',
    ],
    faqs: [
      {
        q: 'Why is the rate so much higher than my old hourly wage?',
        a: 'An employee is paid for every working week, including holidays and quiet days, and the employer pays for equipment, pension and part of the tax. A freelancer pays all of that from billed hours, which are fewer. That is why a freelance rate is usually well above the hourly wage for the same work.',
      },
      {
        q: 'How do I find my tax share?',
        a: 'Use last year: the tax and social charges you paid, divided by your profit. If this is your first year, use a rough figure for your country and income, then check it with an accountant. The calculator treats it as a flat share, while real tax rises in bands.',
      },
      {
        q: 'Should I charge by the hour or by the day?',
        a: 'Both rates come from the same total. A day rate is simpler to invoice and stops clients counting minutes, but it assumes the client gets a full billed day. Set the hours in a billed day to what you will actually give.',
      },
      {
        q: 'Is what I type sent anywhere?',
        a: 'No. The calculation runs as plain JavaScript on this page, and the numbers stay on your device.',
      },
    ],
  },
  article: {
    heading: 'Setting a freelance rate from the income you want',
    paragraphs: [
      'Most freelancers set their first rate by guessing, or by dividing an old salary by 2,080 hours. Both usually come out too low. The better way is to start from what you want to keep and work backwards through tax, costs and the hours you can actually bill.',
      'Here is a worked example. You want to take home 60,000 a year. You expect to pay about 25% of your profit in tax, so you need a profit of 60,000 / 0.75 = 80,000, of which 20,000 goes in tax. Your business costs, such as software, a laptop, insurance and an accountant, are 6,000 a year. So you have to invoice 80,000 + 6,000 = 86,000 in the year.',
      'Now the hours. You take 6 weeks off for holidays, public holidays and sickness, which leaves 46 working weeks. Of a 40-hour week, about 25 hours are billable; the rest goes on finding work, admin and invoices. That is 25 × 46 = 1,150 billable hours. 86,000 / 1,150 = 74.78 an hour. For an 8-hour billed day, the day rate is 598.26.',
      'Compare that with the naive figure. 60,000 / 2,080 hours is 28.85 an hour, less than half the rate you need. Even assuming 40 billable hours a week for 46 weeks, 86,000 / 1,840 hours is 46.74 an hour. The gap is the tax, the costs and the unbilled time, and those are exactly what the calculator makes you write down.',
      'The calculator has limits. It treats tax as a flat share of profit, while real income tax rises in bands and has allowances, and some countries add sales tax or VAT to invoices on top. It assumes every billable hour is billed and paid, with no late or unpaid invoices. It does not tell you what the market will pay. Use the result as your floor: the rate below which the work does not pay you what you set out to earn. It is arithmetic, not financial or tax advice.',
    ],
  },
};

export default copy;
