import type { ToolCopy } from '../types';

/** TSV to CSV: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'TSV to CSV Converter: Tab-Separated or Excel Paste to CSV | YappyKit',
  seoDescription:
    'Convert tab-separated values, or cells copied from Excel or Google Sheets, into a proper CSV with commas or semicolons, quoting each value that needs it.',
  heroTitle: 'TSV to CSV',
  heroNote:
    'Paste cells copied from a spreadsheet, or open a .tsv file, and get a CSV. Values that contain a comma are quoted, so they stay in one cell.',
  content: {
    howItWorks: [
      'The input is always read as tab-separated, which is what a spreadsheet puts on the clipboard when you copy cells. It is read in a background worker, so a large file does not freeze the page.',
      'A cell that starts with a quote mark is read as a quoted value, the way Excel writes a copied cell that holds a line break. Every other cell is taken as it is.',
      'The rows are then written with commas, or with semicolons if you choose. A cell is quoted when it holds the separator, a quote mark or a line break, as the CSV standard requires.',
    ],
    steps: [
      'Copy a range of cells in Excel or Google Sheets and paste it into the box, or open a .tsv file.',
      'Choose commas or semicolons for the CSV.',
      'Copy the CSV, or download it as a .csv file.',
    ],
    tips: [
      'Choose semicolons for a file that colleagues will open in Excel in Germany, France, Brazil or other countries where the comma is the decimal mark.',
      'Values are copied as they are. A number formatted as 1,234.50 in the sheet arrives as that text and is quoted in the CSV, because it contains a comma.',
      'To change a file that is already a CSV, use the CSV Delimiter Converter, which detects the separator it has.',
    ],
    faqs: [
      {
        q: 'Why do some values have quotes around them?',
        a: 'They contain a comma, a quote mark or a line break. Without quotes a CSV reader would split them into more than one cell. Any CSV reader removes the quotes again.',
      },
      {
        q: 'Can I paste straight from Excel?',
        a: 'Yes. Copying cells in Excel, Google Sheets, Numbers or LibreOffice puts tab-separated text on the clipboard, which is exactly what this tool reads.',
      },
      {
        q: 'What about a cell with a line break in it?',
        a: 'Spreadsheets copy such a cell wrapped in quotes, and the tool reads it as one value. In the CSV it is quoted again, so the line break stays inside the cell.',
      },
      {
        q: 'Is my data uploaded?',
        a: 'No. The conversion runs in a worker on this page, on your device.',
      },
    ],
  },
  article: {
    heading: 'From spreadsheet cells to a CSV file that other programs can read',
    paragraphs: [
      'There is a quick way to get a table out of a spreadsheet without going through Save As. Select the cells, copy them, and the clipboard holds tab-separated values: each cell followed by a tab, each row ended by a line break. Paste that into this tool and you have a CSV, ready to download, send or load into a database, with no export dialog and no need to save a copy of the whole workbook.',
      'The difference between the two formats matters as soon as a value contains a comma. In TSV a comma is just a character, so Lee, Ann or 1,234.50 sit happily in one cell. In CSV a comma ends a cell, so those values must be wrapped in double quotes. A converter that only swaps tabs for commas produces a file where those values break into two columns. This tool writes each value properly, adding quotes where the CSV standard says they are needed: around a value holding the separator, a quote mark or a line break, with any quote mark inside doubled.',
      'The input is always read as tab-separated, because that is what this page is for. One spreadsheet habit is handled specially. When a copied cell holds a line break or a quote mark, Excel and Google Sheets wrap that cell in quotes on the clipboard. The tool reads a cell that starts with a quote mark as such a quoted value, so a multi-line address arrives as one cell and not as two half rows. A cell that only contains a quote mark later on, such as 12" pipe, is kept as written.',
      'You choose the CSV separator. Commas are the default and what most software expects. Semicolons are what Excel expects in many countries that use the comma as a decimal mark, including much of Europe and South America; a comma file opened there puts everything in column A. Values are not otherwise changed. Numbers keep the formatting they had in the sheet, leading zeros stay, and line endings follow the input. Blank lines are dropped.',
      'For the opposite direction, turning a CSV into something you can paste into a sheet, use CSV to TSV. For files that already have a separator you want to change, use the CSV Delimiter Converter. All of them run in a worker on your device. The data you paste is never uploaded, which matters when the cells come from a payroll sheet or a customer list.',
    ],
  },
};

export default copy;
