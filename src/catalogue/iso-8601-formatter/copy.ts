import type { ToolCopy } from '../types';

/** ISO 8601 Formatter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'ISO 8601 Formatter: A Date in ISO, RFC 3339, RFC 2822 and Unix | YappyKit',
  seoDescription:
    'Write one date and time in every standard form: ISO 8601 extended and basic, RFC 3339, week and ordinal dates, RFC 2822, HTTP date and Unix time, in any time zone.',
  heroTitle: 'ISO 8601 Formatter',
  heroNote:
    'Type a date, a timestamp or an HTTP date, and pick a time zone. You get the same moment in every standard format, each ready to copy.',
  content: {
    howItWorks: [
      'The input is read as one exact moment. A Unix timestamp or a date with an offset, such as Z or +05:30, needs no zone. A date without an offset is read as a wall time in the zone you pick.',
      'Each format is then written for that zone, with the zone\'s offset at that moment. So a date in July and a date in January can show different offsets in London or New York, because of daylight saving.',
      'Offsets come from your browser\'s own time zone database, not from a table in this page. Nothing you type is sent anywhere.',
    ],
    steps: [
      'Type a date and time, such as 2026-12-04T09:30:00Z, or press Now.',
      'Pick the time zone you want the results written in.',
      'Find the format you need in the list.',
      'Press Copy beside it, or Copy all results for the whole list.',
    ],
    tips: [
      'For JSON and APIs, RFC 3339 is the safe choice: it is ISO 8601 with the options most parsers do not support taken out.',
      'The basic format, such as 20261204T150000+0530, has no colons, so it is safe in file names on every system.',
      'To see how long ago or how far ahead a date is, use Relative Time. To convert timestamps the other way, use the Timestamp Converter.',
    ],
    faqs: [
      {
        q: 'What is the difference between ISO 8601 and RFC 3339?',
        a: 'RFC 3339 is a strict profile of ISO 8601 for the internet. It always has a full date, a time and an offset, and drops options such as week dates and the basic format. Every RFC 3339 timestamp is valid ISO 8601, but not the other way round.',
      },
      {
        q: 'What does the Z at the end mean?',
        a: 'Z means UTC, an offset of zero. It is the same as +00:00. The name comes from the military "Zulu" time zone letter.',
      },
      {
        q: 'Why does a date with no offset give different results in different zones?',
        a: 'A date such as 2026-12-04T09:30 says what a clock showed, not where. 09:30 in Tokyo and 09:30 in London are nine hours apart. The page reads it in the zone you picked, and you can change the zone to see the other readings.',
      },
      {
        q: 'Why is the HTTP date always in GMT?',
        a: 'Because the HTTP standard requires it. Headers such as Last-Modified and Expires must be written in GMT, so that form ignores the zone you picked.',
      },
    ],
  },
  article: {
    heading: 'One moment, twelve ways to write it',
    paragraphs: [
      'Take the moment 2026-12-04T09:30:00Z, half past nine in the morning UTC on Friday, 4 December 2026. Pick Asia/Kolkata as the zone. The ISO 8601 extended form becomes 2026-12-04T15:00:00+05:30, because India is five and a half hours ahead of UTC. The basic form drops the separators: 20261204T150000+0530. RFC 3339 is the same as the extended form here, and that is the one to send to an API.',
      'The same moment has two calendar forms that people rarely see but systems still use. The week date is 2026-W49-5: week 49 of 2026, day 5, which is Friday. The ordinal date is 2026-338, the 338th day of the year. Week dates are common in manufacturing and payroll; ordinal dates appear in astronomy, batch codes and some file names.',
      'The email form, RFC 2822, reads Fri, 04 Dec 2026 15:00:00 +0530. The HTTP date is Fri, 04 Dec 2026 09:30:00 GMT, always in GMT whatever zone you pick. And the Unix forms are 1796376600 in seconds and 1796376600000 in milliseconds. These last ones have no zone at all: they count from the same instant everywhere.',
      'Change the zone to America/New_York and every zone form moves to 04:30 with an offset of -05:00, because New York is on standard time in December. Type a date in July instead and the offset becomes -04:00. The page reads each offset from your browser at that exact moment, so daylight saving rules, including past changes to them, are applied without any table here.',
      'There are limits. The page writes formats; it does not parse every form people type. It reads ISO 8601 dates, Unix timestamps and HTTP dates, and asks for one of those otherwise. Seconds are shown as whole seconds unless the input had milliseconds. Time zone rules come from your browser, so an old browser may not know about a recent change to a country\'s rules.',
    ],
  },
};

export default copy;
