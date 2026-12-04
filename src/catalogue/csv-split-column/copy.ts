import type { ToolCopy } from '../types';

/** Column Splitter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Split a CSV Column: Text to Columns on Any Separator | YappyKit',
  seoDescription:
    'Split one CSV column into several on a space, comma, hyphen or any text, like Excel Text to Columns. Fix the number of parts, name the new columns, trim spaces.',
  heroTitle: 'Column Splitter',
  heroNote:
    'Pick a column and what to split it on, such as a space between first and last name. Choose how many new columns to make and what to call them.',
  content: {
    howItWorks: [
      'The header row is read on the page to list the columns. The split runs in a background worker, so a large file does not freeze the page.',
      'Each value in the chosen column is cut at every place the separator appears. The separator is plain text, not a pattern, so a dot or a slash means just that character.',
      'With a fixed number of new columns, the last one keeps everything that is left over, separators included: Bayo Tunde Okafor split into two on a space gives Bayo and Tunde Okafor. With "as many as needed", the longest value decides the count and shorter values leave the last columns empty.',
    ],
    steps: [
      'Paste the CSV, open a file, or drop one onto the box.',
      'Pick the column to split and the separator to split on.',
      'Choose how many new columns to make and, if you like, their names, separated by commas.',
      'Choose whether to trim spaces and keep the original column, then copy or download the result.',
    ],
    tips: [
      'For names, two columns is usually right: the first word as first name, the rest as last name. People with three-part names keep them whole.',
      'To split "Lee, Ann" on the comma, leave Trim on so the second part is Ann and not " Ann".',
      'The notes say how many rows had no separator at all. Their whole value goes into the first new column.',
      'New columns are placed where the original was, or right after it if you keep it.',
    ],
    faqs: [
      {
        q: 'How do I split full name into first and last name?',
        a: 'Pick the name column, split on A space, choose 2 new columns and name them first, last. The first word goes into first and everything after the first space into last.',
      },
      {
        q: 'Is this the same as Text to Columns in Excel?',
        a: 'It does the same job on a CSV, with one difference: Excel overwrites the columns to the right if there is no room, while this tool inserts new columns and moves the rest along.',
      },
      {
        q: 'What if a value has no separator?',
        a: 'The whole value goes into the first new column and the others are left empty. The notes say how many rows that happened to.',
      },
      {
        q: 'Is the file uploaded?',
        a: 'No. Everything runs on this page, on your device.',
      },
    ],
  },
  article: {
    heading: 'Splitting one CSV column into several, the careful way',
    paragraphs: [
      'Data often arrives with too much in one column. A CRM export has Full name where your mailing tool wants First and Last. A location column holds "Lisbon, PT". A SKU such as SHOE-42-BLK packs a category, a size and a colour into one code. Spreadsheets call the fix Text to Columns. This tool does it on the CSV text itself, which helps with files too large for a spreadsheet, and with files a spreadsheet would damage on the way in by dropping leading zeros or reformatting dates.',
      'You pick the column and the separator. The separator is matched as plain text, so a full stop or a slash means only that character, with no surprises from pattern syntax. Every occurrence splits the value, so SHOE-42-BLK split on a hyphen gives three parts. Values without the separator are not lost: they go whole into the first new column and the rest stay empty, and the notes count how many rows that happened to so you can check them.',
      'How many columns to make is the decision that matters most. Choose "as many as the longest value needs" and every piece gets its own column; one address with an extra comma can then add a column for the whole file. Choose a fixed number and the last column keeps everything left over, separators and all. For names that is usually what you want. Split on a space into two columns and Bayo Tunde Okafor becomes Bayo and Tunde Okafor, rather than three columns where most rows leave the third empty. Names will never split perfectly by rule, because some people have two given names and others have two family names, so treat the result as a first pass and read through it.',
      'The new columns are named from the box below the separator: type the names separated by commas, such as first, last. Any you leave out are numbered after the original column, like "full name 1" and "full name 2". Trim removes the spaces around each part, which matters when splitting "Lee, Ann" on a comma. The original column is replaced by the new ones in the same place, or kept in front of them if you tick Keep the original column. Every other column, the separator and the line endings stay as they were.',
      'The header is read on the page so the column list can be shown, and the split runs in a background worker on your device. Nothing is uploaded. To go the other way, joining first and last name into one column, use the Column Merger.',
    ],
  },
};

export default copy;
