import type { ToolCopy } from '../types';

/** Salary Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Salary Calculator: Hourly to Yearly Pay and Back | YappyKit',
  seoDescription:
    'Convert pay between hourly, daily, weekly, every two weeks, monthly and yearly, from your hours per week, days per week and the weeks you are paid each year.',
  heroTitle: 'Salary Calculator',
  heroNote:
    'Enter your pay and what period it is for. The same pay per hour, day, week, month and year updates as you type.',
  content: {
    howItWorks: [
      'Every figure goes through the yearly total. An hourly rate is multiplied by the hours per week and the paid weeks per year. A daily rate is multiplied by the days per week and the paid weeks. A weekly figure is multiplied by the paid weeks, and a monthly one by 12.',
      'From the yearly total, the calculator divides back down to every other period. A month is a twelfth of the year, so every month is the same. Four weeks is not a month: twelve lots of four weeks leave four weeks of the year out.',
      'Paid weeks per year is 52 when holidays are paid. If you are paid only for the weeks you work, enter fewer. Everything is worked out on this page, and nothing you type leaves your device.',
    ],
    steps: [
      'Enter your pay and choose whether it is per hour, day, week, month or year.',
      'Enter the hours you work per week and the days they are spread over.',
      'Enter the weeks you are paid per year.',
      'Read the same pay for every other period, and copy the one you need.',
    ],
    tips: [
      'Comparing a salaried job with an hourly one? Convert both to a yearly figure with the real hours each involves.',
      'A contractor paid only for weeks worked should enter about 46 to 48 weeks to allow for holidays and gaps.',
      'For the rate a freelancer needs to charge, which includes costs and tax, use the Freelance Rate Calculator.',
    ],
    faqs: [
      {
        q: 'How much is 25 an hour per year?',
        a: 'At 40 hours a week and 52 paid weeks, 25 × 40 × 52 = 52,000 a year. That is 1,000 a week and 4,333.33 a month. At 48 paid weeks it is 48,000.',
      },
      {
        q: 'Why is the monthly figure not four times the weekly one?',
        a: 'A year has 52 weeks and 12 months, so an average month is 52 / 12 = 4.33 weeks. Four weeks would count only 48 weeks of the year. At 1,000 a week, the monthly figure is 4,333.33, not 4,000.',
      },
      {
        q: 'Is this before or after tax?',
        a: 'Before. The calculator converts gross pay between periods. Income tax, social charges, pension and other deductions depend on where you live and are not taken off.',
      },
      {
        q: 'Is what I type sent anywhere?',
        a: 'No. The calculation runs as plain JavaScript on this page, and the numbers stay on your device.',
      },
    ],
  },
  article: {
    heading: 'Converting pay between periods, with the common traps',
    paragraphs: [
      'The safest way to convert pay is to go through the year. Take 25 an hour at 40 hours a week. A year with 52 paid weeks has 40 × 52 = 2,080 paid hours, so the yearly pay is 25 × 2,080 = 52,000. From there, a week is 52,000 / 52 = 1,000, a day in a five-day week is 1,000 / 5 = 200, and a month is 52,000 / 12 = 4,333.33.',
      'Going the other way works the same. A salary of 60,000 a year at 40 hours a week and 52 paid weeks is 60,000 / 2,080 = 28.85 an hour. That number is useful when you compare a salaried offer with hourly or contract work, or when you want to know what an hour of overtime is really worth.',
      'The paid weeks matter more than people expect. An employee with paid holidays is paid for all 52 weeks. A contractor or hourly worker who is not paid for holidays may work only 47 or 48 weeks. At 25 an hour and 40 hours a week, 48 weeks gives 48,000 a year, which is 4,000 a month on average, not 4,333.33. Enter the weeks you are actually paid for.',
      'The most common mistake is to treat a month as four weeks. Twelve lots of four weeks is 48 weeks, so a weekly figure times four undercounts a month by about 8%. An average month is 52 / 12 = 4.33 weeks. Pay that arrives every two weeks comes 26 times a year, so two months of the year have three paydays. The calculator shows the every-two-weeks figure too.',
      'The calculator has limits. It converts gross pay only, before income tax, social charges, pension and other deductions, which depend on where you live. It assumes the same hours every week, with no overtime, shift premiums, bonuses or commission. Some employers use 2,080 hours a year by convention, while others count the real working days in the year, so their hourly figure can differ slightly. Use it to compare offers and plan a budget.',
    ],
  },
};

export default copy;
