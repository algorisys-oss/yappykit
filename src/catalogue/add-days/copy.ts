import type { ToolCopy } from '../types';

/** Add / Subtract Days: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Add or Subtract Days, Weeks, Months or Years to a Date | YappyKit',
  seoDescription:
    'Find the date a number of days, weeks, months or years before or after another date. Month ends are handled exactly, and the result shows its weekday.',
  heroTitle: 'Add / Subtract Days',
  heroNote:
    'What date is 90 days from today, or 6 months before a deadline? Pick a date, type how far to go, and read the answer with its weekday.',
  content: {
    howItWorks: [
      'Years and months are added first. A year is 12 months, and a month moves to the same day number in the target month. When that day does not exist, the result is the last day of that month, and the page says so.',
      'Weeks and days are added next, as exact counts of calendar days. A week is always 7 days, so they never need a month-end rule.',
      'Everything runs on calendar dates with no time of day, so daylight saving changes cannot push the answer onto the wrong day. Nothing you type leaves your browser.',
    ],
    steps: [
      'Pick the start date. It starts as today.',
      'Choose Add or Subtract.',
      'Type the years, months, weeks or days. Leave the others blank.',
      'Read the result, with its weekday and its ISO date, and copy what you need.',
    ],
    tips: [
      'Contracts often say "30 days" when they mean calendar days. If they mean working days, use the Working Days Calculator to check the gap instead.',
      'You can fill several fields at once: 1 year and 2 weeks is a single step.',
      'To go the other way and count the days between two dates, use Date Difference.',
    ],
    faqs: [
      {
        q: 'What is 31 January plus one month?',
        a: 'There is no 31 February, so the result is the last day of February: 28 February, or 29 February in a leap year. A note under the result tells you when this happened. Spreadsheets and most date libraries use the same rule.',
      },
      {
        q: 'Why do months and days give different answers?',
        a: 'Because months are not all the same length. From 1 February, 1 month is 28 days later, but from 1 March it is 31 days later. If you need an exact count of days, type it in the Days field instead of Months.',
      },
      {
        q: 'In what order are the fields applied?',
        a: 'Years and months first, then weeks and days. The order matters at month ends: 31 January plus 1 month and 1 day is 1 March, because 31 January plus 1 month is 28 February. Adding the day first would give 28 February instead.',
      },
      {
        q: 'Does adding 1 year to 29 February work?',
        a: 'Yes. 29 February 2024 plus 1 year is 28 February 2025, because 2025 has no 29 February. Adding 4 years gives 29 February 2028.',
      },
    ],
  },
  article: {
    heading: 'Working out a due date and a renewal date',
    paragraphs: [
      'A due date is the classic case. Doctors count a pregnancy as 280 days from the first day of the last period. If that day was 9 March 2026, type 280 in Days and leave the rest blank. The result is Monday, 14 December 2026. The page also shows the ISO form, 2026-12-14, which is the one to paste into a calendar or a spreadsheet.',
      'A monthly renewal is where the month-end rule shows. Say a subscription started on 31 August 2026. One month later is 30 September, because September has 30 days. The page marks this with a note. Six months later is 28 February 2027, the last day of a short February. Each renewal is counted from the original date, not from the one before, which is why the seventh month goes back to 31 March and not to 28 March.',
      'Going backwards works the same way. Choose Subtract to find the day a notice must be given by. If a lease ends on 30 June 2026 and needs 2 months of notice, subtracting 2 months gives 30 April 2026. Subtracting 8 weeks instead gives 5 May 2026, because 8 weeks is exactly 56 days. Contracts that say "two months" and contracts that say "eight weeks" do not end on the same day, and the difference can matter.',
      'When several fields are filled in, years and months come first, then weeks and days. People say "a month and a day" in that order, and spreadsheets work the same way, so the result matches what you would get from EDATE followed by adding days.',
      'There are limits. The tool knows calendar days only, so it cannot skip weekends or public holidays; for working days use the Working Days Calculator. It has no time of day or time zone, so a deadline at midnight in another country may fall on a different date there. And dates far in the past use the Gregorian calendar backwards, so they will not match records kept in the older Julian calendar.',
    ],
  },
};

export default copy;
