import type { ToolCopy } from '../types';

/** Working Days Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Working Days Calculator: Business Days Between Dates | YappyKit',
  seoDescription:
    'Count the working days between two dates, skipping weekends and any holidays you paste in. Choose your weekend days and whether the end date counts.',
  heroTitle: 'Working Days Calculator',
  heroNote:
    'Pick two dates and get the number of working days between them. Weekends are skipped, and so is any holiday you paste into the list.',
  content: {
    howItWorks: [
      'The span is counted in calendar days first. Weekend days are then counted by arithmetic over whole weeks, so a span of years takes no longer than a span of days.',
      'Each holiday you paste is taken off once, and only when it falls inside the span on a working day. A holiday on a Saturday costs nothing, because Saturday was already off.',
      'There is no built-in holiday calendar. Public holidays differ by country, region and year, and a list that is right in one place is wrong in the next, so you paste the days that apply to you. Nothing you type leaves this page.',
    ],
    steps: [
      'Pick the start date and the end date.',
      'Choose your weekend. Saturday and Sunday is the default; Friday and Saturday is common in parts of the Middle East.',
      'Leave "Count the end date too" ticked if both dates are working days you want counted, as for a leave request.',
      'Paste any holidays, one per line, as YYYY-MM-DD. A name after the date is fine.',
      'Read the working days, and the list of holidays that were taken off.',
    ],
    tips: [
      'Many governments publish their public holidays as a list. Copy the dates for your region into the box, one per line.',
      'When a holiday falls on a weekend and your country gives the next Monday off instead, paste the Monday.',
      'Anything the box cannot read as a date is listed under the results, so a typo cannot quietly change the count.',
    ],
    faqs: [
      {
        q: 'Does the count include the start and end dates?',
        a: 'The start date always counts. The end date counts while "Count the end date too" is ticked, which is the default here because leave and project plans usually include both days. Untick it for a "days between" count, where Monday to Friday is 4 days.',
      },
      {
        q: 'Why are there no public holidays built in?',
        a: 'Because they are different in every country and often in every region, and some move each year. A built-in list would be wrong for most visitors and would look right. Pasting your own list keeps the answer true for you.',
      },
      {
        q: 'What if a holiday is on a weekend?',
        a: 'It is ignored, because the weekend day was already not a working day. It does not appear in the "Holidays taken off" list. If your country gives a substitute day off, add that day to the list.',
      },
      {
        q: 'Can I use a weekend other than Saturday and Sunday?',
        a: 'Yes. Choose Friday and Saturday, Sunday only, or Friday only from the Weekend list. The counts update at once.',
      },
    ],
  },
  article: {
    heading: 'Counting the working days in December 2026',
    paragraphs: [
      'Say you need the working days in December 2026, to plan a project or to check a payslip. Put 2026-12-01 as the start date and 2026-12-31 as the end date, with the end date counted. December has 31 days. Eight of them fall on a Saturday or a Sunday, which leaves 23 weekdays.',
      'Now paste the holidays. In many countries that is 2026-12-25 for Christmas Day and 2026-12-26 for Boxing Day. Christmas Day 2026 is a Friday, so it comes off: 22 working days. Boxing Day is a Saturday, so it changes nothing, and it does not appear in the list of holidays taken off. In the UK the Boxing Day holiday moves to Monday 28 December that year. Add 2026-12-28 to the list and the count drops to 21.',
      'This is why the tool asks for your holidays instead of guessing them. The same December has different working days in Scotland, in Germany and in the United States, and different again in a company that closes between Christmas and New Year. A pasted list makes the rule visible: you can see exactly which days were taken off, and why the others were not.',
      'The weekend setting matters for the same reason. With a Friday and Saturday weekend, the same December has 8 weekend days too, but on different dates, and Christmas Day becomes a weekend day that costs nothing. Pick the weekend that matches the calendar you work to, and check the hint under "Weekend days" to confirm which days were skipped.',
      'The tool has limits. It knows only the holidays you paste. It treats every working day as a full day, so it cannot count half days or shifts. And it reads holiday dates only as YYYY-MM-DD, because 04/05 means April in one country and May in another. Anything it could not read is listed under the results, so nothing is dropped without you seeing it.',
    ],
  },
};

export default copy;
