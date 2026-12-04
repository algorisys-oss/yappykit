import type { ToolCopy } from '../types';

/** Timestamp Converter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Unix Timestamp Converter: Epoch to Date and Back | YappyKit',
  seoDescription:
    'Convert Unix timestamps in seconds or milliseconds to ISO 8601, HTTP dates and any time zone, or turn a date back into epoch time. Runs in your browser.',
  heroTitle: 'Timestamp Converter',
  heroNote:
    'Paste a Unix timestamp or a date and see it every way at once: seconds, milliseconds, ISO 8601, the HTTP date form, and the time in any zone.',
  content: {
    howItWorks: [
      'A Unix timestamp counts the seconds since midnight UTC on 1 January 1970, which programmers call the epoch. It has no time zone: 1700000000 is the same instant in Tokyo and in Toronto. Only when it is shown to a person does a zone come in.',
      'Many systems count milliseconds instead of seconds, which makes the number 1000 times bigger. The tool guesses from the size: below 100 billion it reads seconds, above that milliseconds. It always tells you which it assumed, and you can switch.',
      'Dates can go in too: ISO 8601 (2023-11-14T22:13:20Z) or the HTTP date form (Tue, 14 Nov 2023 22:13:20 GMT). A date with no offset is read in the time zone you picked, never silently in the browser’s. The zone rules come from your browser’s own time zone database, so daylight saving is handled for every zone. Nothing is sent anywhere.',
    ],
    steps: [
      'Paste a timestamp or a date, or press Now for the current time.',
      'Check the note under the results says it read the number the way you meant. If not, pick Seconds or Milliseconds.',
      'Pick a time zone to see the local time there. It starts on your device’s zone.',
      'Copy any result with its own button, or copy them all.',
    ],
    tips: [
      'A 10-digit timestamp is seconds, a 13-digit one is milliseconds. That rule holds for every date from September 2001 to 2286.',
      'JavaScript’s Date.now() and Java’s System.currentTimeMillis() give milliseconds. Unix date +%s, Python’s time.time() and most databases give seconds.',
      'Microsecond and nanosecond timestamps (16 and 19 digits) are refused with a hint: drop the last 3 or 6 digits to get milliseconds.',
      'Negative timestamps are dates before 1970, and they work.',
    ],
    faqs: [
      {
        q: 'Is a Unix timestamp in UTC?',
        a: 'It is not in any zone. It counts seconds from one fixed instant, which is defined in UTC, so converting it to UTC needs no offset. Showing it in New York or Mumbai is a matter of display, which is what the time zone picker does.',
      },
      {
        q: 'Does Unix time count leap seconds?',
        a: 'No. Unix time pretends every day has exactly 86,400 seconds, and during a leap second the clock repeats a second instead. That is why Unix time divides so neatly into days, and why it can be a second off from a true count of elapsed seconds.',
      },
      {
        q: 'What is the year 2038 problem?',
        a: 'Old systems store the timestamp in a signed 32-bit integer, whose largest value is 2147483647. That is 03:14:07 UTC on 19 January 2038. One second later such a counter wraps round to 1901. Systems that use 64-bit time, as modern ones do, are not affected.',
      },
      {
        q: 'Why does a date with no time zone give different answers on different sites?',
        a: 'Because "2023-11-15" names a calendar day, not an instant, until a zone is chosen. Many tools use the browser’s zone without saying so. This one reads it in the zone shown on the page, which you choose.',
      },
    ],
  },
  article: {
    heading: 'Reading 1700000000 by hand',
    paragraphs: [
      'On 14 November 2023 Unix time passed 1,700,000,000, and a few programmers stayed up to watch. It is a good number to decode by hand, because it shows exactly what a timestamp is: a count of seconds and nothing more. Everything else, the date, the hour, the zone, is arithmetic done afterwards.',
      'A day has 86,400 seconds in Unix time, always. 1,700,000,000 divided by 86,400 is 19,675 whole days with 80,000 seconds left over. Those 80,000 seconds are 22 hours (79,200 seconds) plus 800 seconds, which is 13 minutes and 20 seconds. So the time of day is 22:13:20 UTC.',
      'Now the 19,675 days. From 1970 to the start of 2023 is 53 years, and 13 of them were leap years (1972, 1976 and so on up to 2020), so that span holds 53 times 365 plus 13, which is 19,358 days. That leaves 317 days into 2023. January to October add up to 304 days, so 317 is 13 days into November, which makes it the 14th. And since 1 January 1970 was a Thursday, and 19,675 days is 2,810 weeks and 5 days, the day of the week is five on from Thursday: Tuesday. Type 1700000000 into the box and the tool agrees: Tuesday 14 November 2023, 22:13:20 UTC.',
      'The time zone only changes how that instant is written. India is 5 hours 30 minutes ahead of UTC, so the same moment there is 03:43:20 on Wednesday the 15th, and the tool writes it as 2023-11-15T03:43:20+05:30. New York was on standard time that week, 5 hours behind, so it was 17:13:20 on the 14th there. The offset is read from your browser’s zone database at that exact instant, which is why a date in July shows New York at -04:00 instead.',
      'The most common mistake with timestamps is mixing seconds and milliseconds. Read 1700000000 as milliseconds and you get 20 January 1970, a little after 16:13 UTC. Read the millisecond value 1700000000000 as seconds and you land in the year 55,840. The tool avoids both by looking at the size: any timestamp for a date between 1973 and 5138 is under 100 billion in seconds and over it in milliseconds, so the guess is right for every date anyone is likely to paste. It still tells you what it assumed, and one click overrides it.',
      'A few honest limits. Dates are shown in the Gregorian calendar, even before it was adopted. The range stops where JavaScript dates stop, about 275,000 years either side of 1970. Leap seconds are not counted, because Unix time does not count them. And the relative time ("3 days ago") is measured from the moment you typed, rounded down to the largest whole unit, with months taken as 30.44 days.',
    ],
  },
};

export default copy;
