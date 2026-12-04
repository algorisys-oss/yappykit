import type { ToolCopy } from '../types';

/** CSV Delimiter Converter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'CSV Delimiter Converter: Comma, Semicolon, Tab and Pipe | YappyKit',
  seoDescription:
    'Change a CSV separator between comma, semicolon, tab and pipe. Cells are parsed and quoted again, so values that contain the new separator stay in one piece.',
  heroTitle: 'CSV Delimiter Converter',
  heroNote:
    'Switch a file between commas, semicolons, tabs and pipes. Each row is parsed and written again, so a value such as "Lee, Ann" or 3,50 stays in its own cell.',
  content: {
    howItWorks: [
      'The file is read in a background worker. The current separator is detected from the first rows, or you can pick it.',
      'Every cell is parsed first, with its quotes undone. Then the rows are written with the new separator, and a cell is quoted only if it now needs it: when it holds the new separator, a quote mark or a line break.',
      'The values themselves are not changed. The line endings of your file are kept, and blank lines are dropped.',
    ],
    steps: [
      'Paste the delimited text, open a file, or drop one onto the box.',
      'Check the separator it was read with, and change it if the detection was wrong.',
      'Choose the separator to write it with.',
      'Copy the result, or download it. A file that keeps its extension gets the new separator in its name, such as prices-comma.csv.',
    ],
    tips: [
      'Excel in much of Europe opens semicolon files directly, because the comma is the decimal mark there. Convert to semicolons for those colleagues.',
      'Decimal commas such as 3,50 are not turned into 3.50. Only the separator between cells changes.',
      'Pipe-separated files are common in data exchange because pipes rarely appear in text. They download with a .txt extension.',
      'Converting a file to the separator it already uses still tidies its quoting, which can help a strict reader.',
    ],
    faqs: [
      {
        q: 'Why not use find and replace?',
        a: 'Because a cell can contain the separator. Replacing every semicolon with a comma breaks "Hot; large" into two cells and turns 3,50 into a new column. Parsing first and writing again keeps each value whole.',
      },
      {
        q: 'Does it change number formats?',
        a: 'No. 3,50 stays 3,50, so it is quoted when written with commas. Changing decimal marks would change your data, and the tool cannot know which commas are decimals.',
      },
      {
        q: 'Which separators does it support?',
        a: 'Comma, semicolon, tab and pipe, both for reading and for writing.',
      },
      {
        q: 'Is the file uploaded?',
        a: 'No. It is converted in a worker on this page, on your device.',
      },
    ],
  },
  article: {
    heading: 'Comma, semicolon, tab or pipe: changing the separator safely',
    paragraphs: [
      'CSV stands for comma-separated values, but plenty of CSV files use something else. Excel in Germany, France, Brazil and many other countries writes semicolons, because the comma is the decimal mark there and 3,50 has to survive inside a cell. Data copied out of a spreadsheet arrives separated by tabs. Banks and older systems often send files separated by pipes, since a pipe almost never appears in names or addresses. Moving data between these worlds means changing the separator.',
      'The quick way, a find and replace, is also the way that corrupts files. Replace every semicolon with a comma, and a price of 3,50 suddenly reads as two cells. A note such as "Hot; large" that was correctly quoted gets split in the middle. A column count that was consistent becomes ragged, and the import that follows either fails or puts values in the wrong columns.',
      'This converter parses the file first. Each cell is read with its quoting rules, so the separator inside a quoted value is part of the value and a doubled quote mark becomes a single one. Then the rows are written again with the new separator. A cell is quoted only where the new format needs it: when it contains the new separator, a quote mark or a line break. In the example on this page, 3,50 needs quotes once commas separate the cells, and "Hot; large" no longer does once semicolons do not.',
      'Nothing else is touched. Decimal commas stay commas, dates stay as written and spaces stay where they were. Changing 3,50 to 3.50 might look helpful, but the tool cannot know which commas are decimals and which are text, so it leaves that to you. The file keeps its own line endings, and blank lines are dropped. If you convert to the separator the file already uses, the only change is tidier quoting, which can help a strict reader that disliked the original.',
      'Detection works by trying each of the four separators on the first rows and keeping the one that splits every row into the same number of columns. Counting characters is not enough, since a comma-separated address list can hold more semicolons than commas. If the guess is wrong, choose the separator yourself. The downloaded file is named after yours, with the new separator added when the extension stays the same, so it never overwrites the original. The work happens in a worker on your device and nothing is uploaded.',
    ],
  },
};

export default copy;
