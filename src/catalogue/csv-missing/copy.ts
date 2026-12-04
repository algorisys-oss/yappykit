import type { ToolCopy } from '../types';

/** Missing Value Analyzer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Missing Value Analyzer: Find, Fill or Drop Blanks in CSV | YappyKit',
  seoDescription:
    'Count the blank cells in each column of a CSV or Excel file, see which rows have them, then drop those rows or fill the gaps with a value or the value above.',
  heroTitle: 'Missing Value Analyzer',
  heroNote:
    'Open a CSV, TSV or Excel file to count the blanks in each column and see which rows have them. Then drop those rows, or fill the gaps, and download the result.',
  content: {
    howItWorks: [
      'The file is read in a background worker on this device. A cell that is empty or holds only spaces counts as blank.',
      'The report counts the blank cells in each column and in the whole table, the rows that have at least one blank, the complete rows and the rows that are entirely empty.',
      'A fix works on a copy. Dropping removes every row where a chosen column is blank. Filling puts your value, or the last filled value above, into each blank cell of the chosen columns. Your original file is not changed.',
    ],
    steps: [
      'Choose a CSV, TSV or Excel file, drop it on the box, or paste it. Try sample data loads a small orders table with some gaps.',
      'Read the counts and the bar for each column. Open Where the blanks are to see the row numbers.',
      'Pick a fix: drop the rows, fill with a value, or fill with the value above. Tick the columns it should look at, or none for all of them.',
      'Press the button, check the preview, and download the CSV.',
    ],
    tips: [
      'Fill with the value above suits a report where a group name is written once and left blank below it, such as a region over several orders.',
      'To keep rows that are only missing an optional field, such as Notes, tick only the columns that must have a value before you drop rows.',
      'Row numbers count the header as row 1, so row 5 here is row 5 in a spreadsheet.',
      'Filling numbers with 0 changes averages and totals. If the blank means unknown, a label such as Unknown may be the more honest fill.',
    ],
    faqs: [
      {
        q: 'Does a cell with only spaces count as missing?',
        a: 'Yes. A cell that is empty or holds only spaces or tabs is blank. It looks empty in a spreadsheet and almost always means the value is missing.',
      },
      {
        q: 'What happens to a blank at the top when I fill with the value above?',
        a: 'It stays blank, because there is no value above it to copy. Every later blank in that column takes the last filled value before it.',
      },
      {
        q: 'Are n/a, null or a dash counted as missing?',
        a: 'No. Only empty cells and cells of spaces are blank. Text such as n/a is a value. The CSV Analyzer lists values like that in a number column, so you can find them.',
      },
      {
        q: 'Is my data uploaded?',
        a: 'No. The file is read, counted and changed in your browser, and the download is made there too.',
      },
    ],
  },
  article: {
    heading: 'Blank cells: how to find them, and when to drop or fill them',
    paragraphs: [
      'Almost every real table has gaps. A customer left the phone number out, an export wrote nothing where a value was zero, or a report printed a group name once and left the rows below it blank. A blank cell is not a problem by itself. It becomes one when a later step treats it the wrong way: an average that skips it, a join that drops the row, or a chart that draws it as zero. The first job is to know where the blanks are, and this tool does that for every column of the file at once.',
      'The report starts with four counts. Blank cells is the total over the whole table. Rows with a blank is how many rows would be lost if you dropped every incomplete row. Complete rows is what would be left. Entirely empty rows are rows where every cell is blank, which are nearly always a stray line in the export and safe to remove. Below the counts, each column has its own count and a bar showing its share of the rows, so a column that is half empty stands out from one that is missing two values.',
      'There are two honest ways to deal with the gaps. The first is to drop the rows. This is right when a row without the value is useless, such as an order without a quantity. Tick the columns that must be filled, and only rows blank in those columns are dropped, so a missing note does not cost you a whole order. The second is to fill the gaps. A fixed value such as 0 or Unknown suits a column where blank has one known meaning. Fill with the value above suits reports that write a group name once and leave the cells below it empty.',
      'Be careful with the fixed value. Filling a blank price with 0 makes the average price fall and makes the item look free. If blank means not known, a text label keeps that meaning, and a later step can decide what to do with it. The tool does not guess or invent values from the rest of the column, such as a mean or a median, because a made-up number looks exactly like a real one once it is in the file.',
      'Everything happens in a background worker on this device, so files up to 200 MB stay on your computer. The preview shows the first 100 rows of the result, with the remaining blanks marked, and the download holds every row. A fix never changes the file you opened; run another fix and it starts from the original again. To find placeholders such as n/a that are not blank, use the CSV Analyzer, which lists them in any column that is mostly numbers.',
    ],
  },
};

export default copy;
