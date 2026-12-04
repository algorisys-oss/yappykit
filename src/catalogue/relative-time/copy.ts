import type { ToolCopy } from '../types';

/** Relative Time: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Relative Time: "3 Days Ago" or "In 2 Hours" for Any Date | YappyKit',
  seoDescription:
    'Turn any date or timestamp into relative time such as "3 days ago" or "in 2 hours", with the everyday wording apps use and the exact difference down to the second.',
  heroTitle: 'Relative Time',
  heroNote:
    'Type a date or a timestamp. You get it as "3 days ago" or "in 2 hours", the way apps say it, and the exact gap in days, hours, minutes and seconds.',
  content: {
    howItWorks: [
      'The date is compared with now, or with a second date you type. The relative form uses the largest whole unit and rounds down, so 47 hours is "1 day ago", never "2 days ago".',
      'Months and years have no fixed length, so for those the page uses average lengths: 30.44 days for a month and 365.25 for a year. The exact difference underneath uses no averages, so trust it when a day matters.',
      'The everyday wording, such as "yesterday" or "next month", comes from your browser\'s own Intl.RelativeTimeFormat, the same one web apps use. Nothing you type leaves your browser.',
    ],
    steps: [
      'Type a date and time, such as 2026-12-25T18:00, or paste a Unix timestamp.',
      'Leave "Compared with" blank to compare with now, or type a second date.',
      'Read the relative time, the everyday wording and the exact difference.',
      'Copy whichever form you need.',
    ],
    tips: [
      'Compared with now, the answer updates every second, so you can leave the page open as a rough countdown.',
      'Building a "posted 3 hours ago" label? The two wordings here are what Intl.RelativeTimeFormat gives with numeric set to "always" and to "auto".',
      'For a live countdown to a date with days, hours, minutes and seconds, use the Countdown tool.',
    ],
    faqs: [
      {
        q: 'Why does 47 hours show as "1 day ago"?',
        a: 'The relative form uses the largest whole unit and rounds down, as most apps and the Timestamp Converter do. 47 hours is one whole day and 23 hours, so it is "1 day ago". The exact difference row shows the full 1 day and 23 hours.',
      },
      {
        q: 'What is the difference between the two wordings?',
        a: 'The first always uses a number: "1 day ago". The second uses a word where English has one: "yesterday", "tomorrow", "last year". Both come from the browser\'s Intl.RelativeTimeFormat, set to numeric "always" and "auto".',
      },
      {
        q: 'How is a date with no time zone read?',
        a: 'In your device\'s time zone, which the note under the results names. To be exact, add an offset: 2026-12-25T18:00Z is 18:00 UTC, and 2026-12-25T18:00+05:30 is 18:00 in India.',
      },
      {
        q: 'Why is "1 month" not always the same number of days?',
        a: 'Because the relative form counts months as 30.44 days, the average month. A gap of 30 days reads as "30 days", and a gap of 31 days reads as "1 month". For whole calendar months, use Date Difference.',
      },
    ],
  },
  article: {
    heading: 'Writing "posted 2 days ago" correctly',
    paragraphs: [
      'Relative time is how most apps show dates: a comment posted "yesterday", a deploy "3 hours ago", a sale ending "in 2 days". It reads better than a full date, but it hides a few choices. This page shows those choices so you can check what your own code should say.',
      'Say a comment was posted at 2026-12-02T18:00 and you are reading it at 2026-12-04T12:00. Type the first date, and the second into "Compared with". The relative form is "1 day ago", because the gap is 1 day and 18 hours and the page rounds down. The everyday wording is "yesterday", which is what Intl.RelativeTimeFormat gives with numeric set to "auto". The exact difference is 1 day and 18 hours.',
      'Rounding down is a choice, and it explains most of the "that is wrong" reports such labels get. With rounding to the nearest unit instead, 1 day and 18 hours would be "2 days ago", which feels odd for something posted the day before yesterday evening. Rounding down never claims more time has passed than really has. The cost is that 23 hours and 59 minutes still says "23 hours ago".',
      'Months and years are counted with average lengths, because a relative label has no room for "1 month and 3 days". A gap of 400 days is "1 year ago", and in everyday words "last year". If you need whole calendar months, for a billing period or an age, use Date Difference, which counts real months.',
      'There are limits. The page compares two moments; it does not know about business hours or time spent away. The everyday wording comes from your browser, so it can differ slightly between browsers and versions. And a date typed without an offset is read in your device\'s zone, so the same text can mean a different moment on someone else\'s computer.',
    ],
  },
};

export default copy;
