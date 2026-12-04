import type { ToolCopy } from '../types';

/** CSV to TSV: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'CSV to TSV Converter: Comma to Tab-Separated Values | YappyKit',
  seoDescription:
    'Convert CSV to tab-separated values that paste straight into Excel or Google Sheets. Quoted commas are kept inside their cells, and nothing is uploaded.',
  heroTitle: 'CSV to TSV',
  heroNote:
    'Turn a CSV into tab-separated values. Paste the result into a spreadsheet and every value lands in its own cell, including values that contain commas.',
  content: {
    howItWorks: [
      'The CSV is read in a background worker. Its separator is detected from the first rows, so a semicolon or pipe file works too, or you can pick it.',
      'Each cell is parsed with its quotes undone, so "Lee, Ann" becomes the value Lee, Ann. Then the rows are joined with tabs. Values with commas need no quotes in TSV.',
      'A value that holds a tab, a quote mark or a line break is still wrapped in quotes, the way Excel writes TSV. The notes count those cells, because some loaders do not understand quotes in TSV.',
    ],
    steps: [
      'Paste the CSV, open a file, or drop one onto the box.',
      'Check the separator it was read with.',
      'Copy the tab-separated result and paste it into a spreadsheet, or download it as a .tsv file.',
    ],
    tips: [
      'Pasting TSV into Excel or Google Sheets splits it into cells with no import dialog. That is the fastest way to get a CSV into a sheet that is already open.',
      'If a database loader splits on every tab, check the notes for quoted cells: a value with a tab or a line break inside it cannot be stored in plain TSV.',
      'The values are not changed. Numbers, dates and spaces stay exactly as they were in the CSV.',
    ],
    faqs: [
      {
        q: 'What is the difference between CSV and TSV?',
        a: 'Only the separator: CSV puts a comma between values and TSV puts a tab. Because tabs rarely appear in text, TSV needs quotes far less often, which makes it easier for simple programs to read.',
      },
      {
        q: 'Why are some cells still in quotes?',
        a: 'They contain a tab, a quote mark or a line break. TSV has no official way to hold those, so the tool quotes them the way Excel does. The notes say how many there are.',
      },
      {
        q: 'Can it read a semicolon-separated file?',
        a: 'Yes. It detects comma, semicolon, tab and pipe. For other conversions, such as semicolon to comma, use the CSV Delimiter Converter.',
      },
      {
        q: 'Is my data uploaded?',
        a: 'No. The conversion runs in a worker on this page, on your device.',
      },
    ],
  },
  article: {
    heading: 'From CSV to tab-separated values, and why tabs paste so well',
    paragraphs: [
      'Tab-separated values are the format spreadsheets speak on the clipboard. Copy a block of cells in Excel or Google Sheets and what lands on the clipboard is text with a tab between cells and a line break between rows. Paste text in that shape back into a sheet and it fills the cells directly, with no import dialog and no question about separators. Converting a CSV to TSV is often just a way to get data into a spreadsheet that is already open.',
      'The conversion looks like it should be a matter of replacing commas with tabs, and that is where it goes wrong. A CSV value that contains a comma is wrapped in quotes: "Lee, Ann". Replace the comma and you get "Lee<tab> Ann", which a spreadsheet splits into two cells and which still has its quotes. This tool parses the CSV properly first. It reads the quoted value as Lee, Ann, and writes it into the TSV as it is, because a comma means nothing special once tabs separate the cells.',
      'That is the main appeal of TSV. Tabs almost never appear in names, addresses or descriptions, so almost nothing needs quoting, and many simple programs read TSV by splitting each line on tabs. The catch is the few values that do contain a tab, a quote mark or a line break. TSV has no single standard for those. Excel, and most libraries, wrap them in quotes as CSV does, and this tool follows that. A loader that splits on every tab will misread such cells, so the notes say how many there are and you can decide whether to clean them first.',
      'The CSV can be comma, semicolon or pipe separated: the tool detects which by checking which separator splits the first rows into an equal number of columns, and you can override it. Values are copied across untouched, including decimal commas, dates and leading zeros, and the file keeps its own line endings. Blank lines are dropped. The download is named after your file with a .tsv extension.',
      'To go the other way, from cells copied out of a spreadsheet to a proper CSV, use TSV to CSV. For other separator changes there is the CSV Delimiter Converter. All three run in a worker on your device, so a file of customer records can be converted without being uploaded anywhere.',
    ],
  },
};

export default copy;
