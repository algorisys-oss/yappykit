import type { ToolCopy } from '../types';

/** Extract Phone Numbers: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Extract Phone Numbers from Text, One per Line | YappyKit',
  seoDescription:
    'Paste a contact list, a signature block or a web page and get the phone numbers in it, one per line. Says plainly which formats it finds and which it misses.',
  heroTitle: 'Extract Phone Numbers',
  heroNote:
    'Paste any text. Numbers shaped like phone numbers are listed one per line, as written, ready to copy.',
  content: {
    howItWorks: [
      'A phone number here is 7 to 15 digits, with an optional + and country code in front and an optional area code in brackets. Between any two digits there may be one space, dot or hyphen. 15 digits is the longest number the international standard allows.',
      'Numbers are listed as written, so +44 20 7946 0958 and (555) 123-4567 keep their spaces and brackets. Repeats are left out unless you switch that off.',
      'A date written as 2024-05-01 has eight digits and would fit the shape, so dates in that form are skipped. The scan runs in your browser, in a background worker, and nothing is uploaded.',
    ],
    steps: [
      'Paste the text into the box: a contact page, signatures, a CRM export or notes.',
      'Read the count to see how many numbers were found and how many repeats were left out.',
      'Look down the list for order numbers or IDs that happen to have the same shape, and delete them.',
      'Press Copy list, or download the list as a .txt file.',
    ],
    tips: [
      'The tool does not reformat numbers. If you need one format, paste the list into a sheet and clean it there.',
      'A number with an extension such as "ext. 204" is found without the extension.',
      'Untick "List each one once" to keep every occurrence, for example to see which number appears on most pages.',
    ],
    faqs: [
      {
        q: 'Which formats does it find?',
        a: 'International numbers such as +44 20 7946 0958 or +91 98765 43210, numbers with the area code in brackets such as (555) 123-4567, and plain runs of digits split by single spaces, dots or hyphens such as 020.7946.0958. It needs at least 7 digits.',
      },
      {
        q: 'Which formats does it miss?',
        a: 'Numbers spelled with letters such as 1-800-FLOWERS, numbers with two separators in a row such as "020 - 7946 0958", short numbers under 7 digits such as 112, and the extension part of a number. A number split across two lines is not joined.',
      },
      {
        q: 'Why does it list an order number?',
        a: 'A pattern cannot know what a number is for. An order number like 4501-2231-88 has the same shape as a phone number, so it is listed. Telling them apart needs a country and a numbering plan, which plain text does not carry.',
      },
      {
        q: 'Does it check that a number is in service?',
        a: 'No. It reads text only. Nothing you paste leaves your device.',
      },
    ],
  },
  article: {
    heading: 'Getting phone numbers out of a supplier list, and what to check after',
    paragraphs: [
      'Say a colleague sends you a long email listing twenty suppliers, each with a name, an address, opening hours and a phone number, all as running text. You need the numbers in a sheet. Paste the email into the box and the numbers come out one per line, in the order they appear.',
      'A short example shows what is found and what is not. The text "Call +44 20 7946 0958 or (555) 123-4567; not 2024-05-01." gives two numbers: +44 20 7946 0958 and (555) 123-4567. The date is skipped, because a date written year first with hyphens is a common shape that would otherwise slip in.',
      'Phone numbers have no single shape. The United Kingdom groups digits one way, India another, and the United States puts the area code in brackets. A pattern loose enough for all of them will also catch some things that are not phone numbers, such as order numbers, tracking codes or long reference numbers with hyphens. That is why the result is a list to check, not a list to trust. The count line tells you how many were found, so you can compare it with the number of suppliers you expected.',
      'The rules are simple to remember. A number needs 7 to 15 digits. It may start with + and a country code, and it may have an area code in brackets. Between two digits there may be at most one space, dot or hyphen. Anything joined to a letter, such as a model code like XR2000-15, is left out.',
      'The limits are real, and worth saying plainly. Numbers written with letters, such as 1-800-FLOWERS, are not found. Short numbers such as 112 or 999 are below the 7-digit floor. Numbers with spaces around a hyphen, such as "020 - 7946 0958", are cut into pieces or missed. Extensions are dropped. And the tool cannot tell you whether a number is valid in its country or still in service. It finds the shape; you decide what it is.',
    ],
  },
};

export default copy;
