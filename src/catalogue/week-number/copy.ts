import type { ToolCopy } from '../types';

/** Week Number: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Week Number: ISO 8601 Week of Any Date, and Its Dates | YappyKit',
  seoDescription:
    'Find the ISO 8601 week number of any date, its week date such as 2026-W49-5, and the day of the year. Or type a week number to see its Monday to Sunday dates.',
  heroTitle: 'Week Number',
  heroNote:
    'Pick a date to see its ISO week number and the Monday to Sunday it belongs to. Or type a year and a week number to list that week\'s dates.',
  content: {
    howItWorks: [
      'ISO 8601 weeks start on Monday. Week 1 of a year is the week that holds the year\'s first Thursday, which is the same as the week that holds 4 January.',
      'So every week belongs to the year its Thursday falls in. The last days of December can be in week 1 of the next year, and the first days of January can be in week 52 or 53 of the year before. The page names the week\'s year whenever it differs from the date\'s year.',
      'Most years have 52 ISO weeks. A year has 53 when it starts on a Thursday, or when it is a leap year that starts on a Wednesday. Everything is worked out in your browser.',
    ],
    steps: [
      'To find a week number, keep "Week of a date" selected and pick a date. It starts as today.',
      'Read the week number, the ISO week date, the Monday and Sunday of that week, and the day of the year.',
      'To go the other way, choose "Dates of a week" and type a year and a week number.',
      'Copy any result with the button beside it.',
    ],
    tips: [
      'The ISO week date, such as 2026-W49-5, sorts correctly as text, which makes it handy in file names and spreadsheets.',
      'In Excel and Google Sheets, ISOWEEKNUM gives the same week number as this page. WEEKNUM, without ISO, uses a different rule by default.',
      'US calendars often start weeks on Sunday and count 1 January as week 1. Those numbers can differ from ISO weeks by one.',
    ],
    faqs: [
      {
        q: 'Why is 1 January sometimes in week 52 or 53?',
        a: 'Because week 1 is the week with the year\'s first Thursday. If 1 January is a Friday, Saturday or Sunday, that week\'s Thursday is in December, so the week belongs to the year before. 1 January 2027 is a Friday, so it is in week 53 of 2026.',
      },
      {
        q: 'Which years have 53 weeks?',
        a: 'Years that start on a Thursday, and leap years that start on a Wednesday. 2020 and 2026 have 53 ISO weeks; 2025 and 2027 have 52. The page shows the count for the week\'s year.',
      },
      {
        q: 'Is this the same week number my calendar app shows?',
        a: 'Most European calendars and Outlook set to ISO weeks will match. Calendars set to start the week on Sunday, common in the United States, number weeks differently and can be one off, especially in early January.',
      },
      {
        q: 'What does the last digit of 2026-W49-5 mean?',
        a: 'It is the day of the week, counting Monday as 1 and Sunday as 7. So 2026-W49-5 is the Friday of week 49 of 2026, which is 4 December 2026.',
      },
    ],
  },
  article: {
    heading: 'Where week numbers change year',
    paragraphs: [
      'Take Friday, 4 December 2026. Its ISO week is 49, and its ISO week date is 2026-W49-5: week 49, day 5. That week runs from Monday, 30 November to Sunday, 6 December 2026. It is also day 338 of the year. For most dates in the middle of a year, that is all there is to it.',
      'The edges of a year are where people get caught. 2026 starts on a Thursday, so week 1 of 2026 began on Monday, 29 December 2025. Those three December days carry a 2026 week number even though their calendar year is 2025. At the other end, 2026 has 53 weeks, and week 53 runs from Monday, 28 December 2026 to Sunday, 3 January 2027. So 1 January 2027 is in week 53 of 2026, and week 1 of 2027 does not start until 4 January.',
      'This is why the page names the week\'s year whenever it differs from the calendar year. If a report is filed "for week 53", it matters which year that is, and a sheet that takes the calendar year of 1 January 2027 will file it under the wrong one. The ISO week date carries the week\'s year in it, 2026-W53-5, which removes the doubt.',
      'The reverse lookup is for plans written in weeks. A supplier may promise delivery "in week 7". Choose "Dates of a week", type 2027 and 7, and the page lists Monday, 15 February to Sunday, 21 February 2027. A week number past the end of the year, such as week 53 of 2027, gets a message instead of a wrong date.',
      'The tool follows ISO 8601 only. It does not show the US system, where weeks start on Sunday and week 1 is the week with 1 January, or the broadcast and retail calendars some industries use. If your organisation numbers weeks another way, its numbers can differ from these by one near the start and end of a year.',
    ],
  },
};

export default copy;
