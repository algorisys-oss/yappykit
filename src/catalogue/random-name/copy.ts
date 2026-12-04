import type { ToolCopy } from '../types';

/** Random Name Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Random Name Generator: Fake Names and Usernames for Testing | YappyKit',
  seoDescription:
    'Make up to 100 random full names, first names or usernames at once, for test data, sample sign-ups, mock-ups and placeholders. Made in your browser.',
  heroTitle: 'Random Name Generator',
  heroNote:
    'Pick full names, first names or usernames and how many you need. Copy or download the list for test data, mock-ups and sample accounts.',
  content: {
    howItWorks: [
      'Full names pair a random first name with a random last name, from two built-in lists of 100 names each. The names come from many languages, so a batch looks like a real, mixed group of people.',
      'Usernames join an adjective and an animal with an underscore and add two digits, such as quiet_otter42. They use only lowercase letters, one underscore and digits, which most sign-up forms accept.',
      'Every draw uses your browser\'s secure random generator, and no name repeats within one batch.',
    ],
    steps: [
      'Pick Full names, First names or Usernames.',
      'Type how many you need, up to 100.',
      'Copy the list, or download it as a text file.',
      'Press New names for a fresh batch.',
    ],
    tips: [
      'Test a form with names that have hyphens and short forms, such as Ji-woo and Bo, not only long English names.',
      'Need emails too? Add @example.com to a username; example.com is reserved for exactly this.',
      'For whole fake records with emails, cities and dates, use the Mock Data Generator.',
    ],
    faqs: [
      {
        q: 'Are these real people?',
        a: 'No. Each full name is a random first name with a random last name, so any match with a real person is chance. Do not use generated names to pose as a real person.',
      },
      {
        q: 'How many different names can it make?',
        a: '100 first names times 100 last names gives 10,000 full names. Usernames combine 40 adjectives, 40 animals and 100 two-digit endings, which gives 160,000.',
      },
      {
        q: 'Can I use these names in a story or a game?',
        a: 'Yes. They are ordinary names, free to use. For a character, a name generator is a starting point: change it until it fits.',
      },
    ],
  },
  article: {
    heading: 'Using made-up names well in test data and mock-ups',
    paragraphs: [
      'Placeholder names show up everywhere: in screenshots of a new app, in a database seeded for testing, in a slide that shows what a dashboard will look like. Real customers\' names do not belong in any of those, both for privacy and because a screenshot travels further than you expect. Generated names fill the gap.',
      'Good test names are varied. If every test user is called John Smith, a form that breaks on a hyphen, an apostrophe or a two-letter name will pass every test and fail its first real customer. The built-in lists here include short names such as Bo and Ida, a hyphenated name, Ji-woo, and last names from more than a dozen languages, from Okafor and Nakamura to Kowalski and Yilmaz. A batch of ten names is more likely to show a layout that cannot fit a long name.',
      'Usernames follow a different rule. Many sign-up forms accept only lowercase letters, digits and an underscore, so the generator sticks to those. An adjective, an animal and two digits, such as swift_heron07, is easy to read aloud, easy to type in a test script, and unlikely to clash with a real account. For a matching email address, add @example.com: the example.com domain is reserved for documentation and testing, so mail sent there goes nowhere.',
      'A worked example: a team testing a booking form needs 25 sample guests. They pick Full names, type 25 and download names.txt. One line per name makes the file easy to paste into a spreadsheet column or a seed script. Pressing New names gives a fresh set when a test needs data it has not seen before.',
      'The generator has limits. Its lists hold 100 first names, 100 last names, 40 adjectives and 40 animals, which is plenty for test data but not for a large realistic population. Names are not tied to a gender, a country or an age, and the full names do not follow the naming order of every culture. It makes up to 100 names at a time, with no repeats in one batch.',
    ],
  },
};

export default copy;
