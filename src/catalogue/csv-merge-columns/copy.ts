import type { ToolCopy } from '../types';

/** Column Merger: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Merge CSV Columns: Combine First and Last Name and More | YappyKit',
  seoDescription:
    'Join two or more CSV columns into one, such as first and last name into full name. Pick the order and separator, skip empty cells, and keep or replace the originals.',
  heroTitle: 'Column Merger',
  heroNote:
    'Tick the columns to join, in the order you want them, and choose what goes between the values. Empty cells can be skipped, so a missing middle name leaves no double space.',
  content: {
    howItWorks: [
      'The header row is read on the page to list the columns. The merge itself runs in a background worker, so a large file does not freeze the page.',
      'Columns are picked by position, in the order you tick them, so two columns with the same name are still told apart. For each row, the chosen values are joined with your separator.',
      'With Skip empty cells on, blank values are left out before joining, so Ann, an empty middle name and Lee make Ann Lee. The merged column replaces the first merged column, or, if you keep the originals, it goes right after the last of them.',
    ],
    steps: [
      'Paste the CSV, open a file, or drop one onto the box.',
      'Tick the columns to merge, in the order their values should appear. The numbers beside them show the order.',
      'Choose what goes between the values and, if you like, a name for the new column.',
      'Choose whether to skip empty cells and keep the original columns, then copy or download the merged CSV.',
    ],
    tips: [
      'To change the order, untick a column and tick it again: it moves to the end.',
      'Left empty, the new column is named after the merged ones joined the same way, such as "first last".',
      'Need a separator that is not in the list, such as " / " or " - "? Choose Something else and type it.',
      'Rows shorter than the header are read as having empty cells, so values never shift into the wrong column.',
    ],
    faqs: [
      {
        q: 'How do I combine first and last name in a CSV?',
        a: 'Tick the first name column, then the last name column, choose A space as the separator, and name the new column. Turn on Skip empty cells so rows with a missing part do not get a stray space.',
      },
      {
        q: 'Can I merge more than two columns?',
        a: 'Yes, as many as the file has. They are joined in the order you tick them.',
      },
      {
        q: 'Are the original columns removed?',
        a: 'By default, yes: the merged column takes the place of the first one. Tick Keep the original columns to leave them in place and add the merged column after the last of them.',
      },
      {
        q: 'Is the file uploaded?',
        a: 'No. Everything runs on this page, on your device.',
      },
    ],
  },
  article: {
    heading: 'Merging CSV columns without stray spaces or shifted values',
    paragraphs: [
      'Joining columns is one of the most common spreadsheet chores. A mailing tool wants one Name field but the export has first and last. An address needs street, city and postcode in one line. A product key is built from a category code and a number. In a spreadsheet you write a formula, fill it down and copy the values over; with a CSV of fifty thousand rows, or one you cannot open in a spreadsheet without it mangling the IDs, that gets awkward. This tool does the same job on the text itself.',
      'You choose the columns by ticking them, and the order you tick them is the order of the values. The page shows that order as a number beside each column. Columns are tracked by position rather than by name. A file that has two columns both called Name, which happens more than you would think, still merges the two you meant.',
      'The separator is the text placed between values. A space suits names, a comma and a space suits addresses, a hyphen suits codes, and Nothing joins values directly. Anything else can be typed. Empty cells are the usual source of untidy output: a person with no middle name ends up as "Ann  Lee", with two spaces, and an address with no second line ends up with ", ," in the middle. Skip empty cells leaves blank values out before joining, which avoids all of that. Turn it off when the position of each part matters, such as in a code that must always have three segments.',
      'The merged column takes the place of the first column you merged, and the others are removed. If you want to keep them, for checking or because other systems still read them, tick Keep the original columns and the merged one is added after the last of them. You can name the new column, or leave the name empty and it is built from the merged names. Rows that are shorter than the header are read as having empty cells at the end, so a ragged file never shifts a value from one column into another.',
      'Everything else in the file is kept as it was: the separator, the line endings and every other column. The header row is read on the page so the column list can be shown, and the merge runs in a worker on your device. Nothing is uploaded. To do the opposite, splitting a full name into first and last, use the Column Splitter.',
    ],
  },
};

export default copy;
