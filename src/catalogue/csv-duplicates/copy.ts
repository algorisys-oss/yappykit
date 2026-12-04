import type { ToolCopy } from '../types';

/** Duplicate Row Finder: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Duplicate Row Finder: Find and Remove Duplicate Rows | YappyKit',
  seoDescription:
    'Find repeated rows in a CSV or Excel file, comparing whole rows or only the columns you pick, such as email. See each group, then download the file without them.',
  heroTitle: 'Duplicate Row Finder',
  heroNote:
    'Open a CSV, TSV or Excel file to find rows that repeat, by every column or only the ones you choose. The first row of each group is kept.',
  content: {
    howItWorks: [
      'The file is read in a background worker on this device. Each row gets a key made from the columns you compare by, or from the whole row when none are ticked.',
      'Rows with the same key form a group. The first row of each group is kept and the rest are removed, so the result keeps the order of your file.',
      'By default the comparison ignores upper and lower case and spaces at the start and end of a cell, because ann@example.com and Ann@Example.com  are the same address. Both can be turned off.',
    ],
    steps: [
      'Choose a CSV, TSV or Excel file, drop it on the box, or paste it. Try sample data has one order entered twice.',
      'Tick the columns that make two rows the same, such as Email or Order ID. Leave them all unticked to compare whole rows.',
      'Read the groups: which row is kept, which rows are removed, and the values they share.',
      'Check the preview and download the CSV without duplicates.',
    ],
    tips: [
      'Comparing by a key column finds people or orders entered twice with small differences elsewhere, such as a different date. Comparing whole rows finds only exact copies.',
      'Row numbers count the header as row 1, so you can find each duplicate in a spreadsheet.',
      'To keep the newest copy of each row instead of the first, sort the file newest first with Sort & Filter Data, then run it here.',
      'The list shows the first 200 groups. The count and the download cover all of them.',
    ],
    faqs: [
      {
        q: 'Which row of a duplicate group is kept?',
        a: 'The first one in the file. The others are removed, and every row that is not a duplicate stays where it was.',
      },
      {
        q: 'Are "Ann" and "ann " counted as the same?',
        a: 'Yes, by default, because case and spaces at the ends are ignored. Untick those options to compare the cells exactly as they are written.',
      },
      {
        q: 'Can it find near duplicates, such as Jon and John?',
        a: 'No. Two rows are duplicates when their compared cells match exactly, after the case and space options. Fuzzy matching guesses, and a guess that merges two different customers is worse than a duplicate left in.',
      },
      {
        q: 'Is my file uploaded?',
        a: 'No. It is read and compared in your browser, and the download is made there too.',
      },
    ],
  },
  article: {
    heading: 'Duplicate rows: exact copies and repeated keys',
    paragraphs: [
      'Duplicates get into a table in a few common ways. An export runs twice and the two files are pasted together. A form is submitted again after a slow page. Two lists of contacts are merged and the same person is in both. The first kind gives exact copies, where every cell matches. The others give rows that share a key, such as an email address or an order number, but differ somewhere else, such as a sign-up date. This tool finds both, depending on which columns you compare.',
      'With no columns ticked, the whole row is compared. Two rows are duplicates only when every cell matches. This is the safe choice when you only want to remove the copies an export or a paste created. Tick one or more columns, and only those are compared. Tick Email, and two rows with the same address are duplicates even if the names are spelled differently. Tick Order ID and Product, and the same product on the same order counts once. The table of groups shows the values each group shares, so you can see what the comparison treated as the same.',
      'Two small differences hide many real duplicates, so both are ignored by default. The first is case: Ann@Example.com and ann@example.com reach the same inbox. The second is spaces at the start or end of a cell, which are invisible in a spreadsheet and common in data typed by hand or pasted from a web page. Untick either option when the difference matters, such as case-sensitive codes. Spaces inside a value are never ignored, because they can change its meaning.',
      'In each group, the first row in the file is kept and the rest are removed. The result keeps the file\'s order, so the table still reads the way it did. If the copy you want to keep is the newest, sort the file by date with the newest first using Sort & Filter Data, download it, and open it here. The tool does not merge rows or pick values from different copies, because that decision needs knowledge of the data that a tool does not have.',
      'Everything runs in a background worker on this device. Files up to 200 MB are read without being uploaded, and Excel files are read from their first sheet. Each group lists its row numbers, counting the header as row 1 like a spreadsheet does, so you can check them in the original before you replace it. The preview shows the first 100 rows of the result and the download has all of them. The file you opened is never changed.',
    ],
  },
};

export default copy;
