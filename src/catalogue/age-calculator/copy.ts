import type { ToolCopy } from '../types';

/** Age Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Age Calculator: Exact Age in Years, Months and Days | YappyKit',
  seoDescription:
    'Enter a date of birth to get an exact age in years, months and days, the same age in months, weeks and days, and the date and weekday of the next birthday.',
  heroTitle: 'Age Calculator',
  heroNote:
    'Pick a date of birth. You get the exact age today, or on any date you choose, and how long until the next birthday.',
  content: {
    howItWorks: [
      'The age is the number of whole birthdays passed, then the whole months since the last birthday, then the days left over. That is the way a person counts their own age, and the way forms ask for it.',
      'Totals in months, weeks and days are counted from real calendar days, so leap days are included wherever they fall.',
      'The date of birth stays on this page. Nothing is sent or saved, so closing the tab forgets it.',
    ],
    steps: [
      'Pick the date of birth.',
      'Leave "Age on" as today, or pick another date, such as the day of an exam or a cut-off date on a form.',
      'Read the age, the totals and the next birthday.',
      'Press Copy beside a result, or Copy all results, to paste it elsewhere.',
    ],
    tips: [
      'School and sports rules often ask for an age "on 31 August" or "on 1 January". Put that date in "Age on" to check eligibility.',
      'The weekday you were born on is shown too, for the nursery rhyme.',
      'To count the days between any two dates, not just from a birthday, use Date Difference.',
    ],
    faqs: [
      {
        q: 'How is a 29 February birthday handled?',
        a: 'In years without a 29 February, the birthday is counted on 28 February. Some legal systems use 1 March instead, so if the exact day matters for a legal age, check the local rule. The page shows a note when the date of birth is 29 February.',
      },
      {
        q: 'Why does my age in days not equal my age in years times 365?',
        a: 'Because of leap years. Every leap day since your birth adds one day, so a 36-year-old has lived about 9 more days than 36 times 365.',
      },
      {
        q: 'Can I work out an age on a past or future date?',
        a: 'Yes. Change "Age on" to any date after the date of birth. This is how to find someone\'s age on a past event, or how old a child will be on a school start date.',
      },
      {
        q: 'Does the age include the time of day I was born?',
        a: 'No. The tool counts calendar dates, so it changes at midnight on the birthday, not at the hour of birth. That matches the way ages are used on forms and in law.',
      },
    ],
  },
  article: {
    heading: 'Reading an age three ways',
    paragraphs: [
      'Take someone born on Sunday, 15 July 1990, and count to 4 December 2026. The first answer is the one people say out loud: 36 years, 4 months and 19 days. The 36 is the number of birthdays passed. The 4 months run from 15 July to 15 November 2026. The 19 days run from 15 November to 4 December.',
      'The same span can be read as 436 months and 19 days, as 1,898 weeks and 5 days, or as 13,291 days. These totals are useful for different jobs. Paediatricians use months for young children. Weeks are how a pregnancy or a baby\'s first months are counted. Days are what you need for a "10,000 days old" party, which this person passed in their late twenties.',
      'The next birthday is Thursday, 15 July 2027, in 223 days, when they turn 37. On the birthday itself, the page says "Today" and shows the new age. Months count the same way as birthdays, so someone born on 31 January turns one month older on the last day of February.',
      'Eligibility rules are the most common reason to change the "Age on" date. A school may admit children who are 5 by 31 August. A junior league may set its age groups by the age on 1 January. Put the cut-off date in "Age on" and read the years. If the result is one day short, the birthday is the day after the cut-off, which is exactly the case those rules exist to settle.',
      'The limits are simple. The tool works with dates only, not times or time zones, so it cannot say whether someone born just before midnight in one country is a day older in another. Some legal systems count a 29 February birthday on 1 March rather than 28 February. And for dates centuries ago, the Gregorian calendar is applied backwards, which differs from records kept in the Julian calendar.',
    ],
  },
};

export default copy;
