import type { ToolCopy } from '../types';

/** CSV Analyzer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'CSV Analyzer: Column Types, Blanks and Ranges | YappyKit',
  seoDescription:
    'Open a CSV or Excel file to see what each column holds: its type, how many cells are blank, its distinct values, its range and its most common values. Nothing is uploaded.',
  heroTitle: 'CSV Analyzer',
  heroNote:
    'Open a CSV, TSV or Excel file. Each column gets a short report: what type it holds, how full it is, its range and its most common values.',
  content: {
    howItWorks: [
      'The file is read in a background worker on this device, so a large table does not freeze the page and is never uploaded.',
      'Each column is checked cell by cell. A cell that is empty or only spaces counts as blank. The rest are tested as numbers, dates and yes or no values, and the column gets the type that fits every filled cell.',
      'A column where at least 8 in 10 filled cells are numbers, but not all, is marked Mostly numbers, and the values that are not numbers are listed. That is usually a typo or a placeholder such as n/a.',
    ],
    steps: [
      'Choose a CSV, TSV or Excel file, drop it on the box, or paste it. Try sample data shows a small, untidy orders table.',
      'Read the warnings at the top first. They name the columns that are empty or that mix numbers with text.',
      'Look through the column cards for the type, the share of filled cells, the range and the most common values.',
      'Open another file at any time to analyze it instead.',
    ],
    tips: [
      'Numbers with thousands separators, such as 1,250, are read as numbers. 12,34 is not, because a European decimal comma cannot be told apart from a broken thousands group.',
      'The earliest and latest dates are shown only when every date in the column is written as YYYY-MM-DD, because only that form sorts correctly as text.',
      'A column with as many distinct values as rows, such as an ID, does not list most common values: each one appears once.',
      'For an Excel workbook only the first sheet is read, and the report says how many sheets were left out.',
    ],
    faqs: [
      {
        q: 'How large a file can it analyze?',
        a: 'Up to 200 MB. The whole table is held in this tab\'s memory, so past that a browser can run out. Split a larger file and analyze each part.',
      },
      {
        q: 'Why is a number column marked Mostly numbers?',
        a: 'At least one filled cell in it is not a number. The card lists up to three of those values. Fix them in the source, or use the Missing Value Analyzer or the CSV Cleaner if they are blanks or stray spaces.',
      },
      {
        q: 'Which dates does it recognise?',
        a: 'ISO dates such as 2024-01-05, with or without a time, and short dates such as 05/01/2024 or 5.1.24. A column is marked Dates only when every filled cell is one of these.',
      },
      {
        q: 'Is my file uploaded?',
        a: 'No. It is read and analyzed in your browser. Nothing in it is sent to YappyKit or anywhere else.',
      },
    ],
  },
  article: {
    heading: 'What to check in a CSV before you trust it',
    paragraphs: [
      'A CSV file has no types. Every cell is text until something reads it, and two programs can read the same column in two different ways. A spreadsheet guesses per cell, a database import guesses per column from the first rows, and a script guesses not at all. Before you load a file into any of them, it pays to know what each column actually holds. This tool reads every cell of every column and tells you, so the surprise happens here and not halfway through an import.',
      'The type is the first thing to look at. A column is Whole numbers or Numbers only when every filled cell is a number. When at least eight in ten are numbers and the rest are not, the column is marked Mostly numbers, and the odd values are listed. In real exports those are almost always a placeholder such as n/a, a dash, a unit typed into the cell, or a note someone left. A database import would reject them or, worse, turn the whole column into text. Dates and yes or no columns are recognised the same way, and anything else is Text.',
      'The second thing is how full each column is. The card shows how many cells are filled, as a count and as a share of the rows, and how many are blank. A blank here means empty or only spaces, because a cell holding three spaces is as empty as one holding nothing. A column that is entirely blank is flagged at the top of the report. It is often an export artefact, such as a trailing comma on every line, and can be dropped with the CSV Cleaner.',
      'For number columns the card also gives the minimum, the maximum, the mean and the sum. These are the fastest way to find a value that is wrong by a factor of a thousand, a negative quantity, or a price typed in cents in a column of dollars. For dates written as YYYY-MM-DD it gives the earliest and latest, which shows at once whether the export covers the period you expected. The most common values, with a bar for each, show the categories a column uses and catch spellings that should be the same, such as North and north.',
      'Everything runs in a background worker on this device. The file is not uploaded, so the tool is safe to use on customer lists, payroll exports and other data you are not allowed to send anywhere. Files up to 200 MB are accepted. For an Excel workbook the first sheet is read, and the report says when other sheets were left out. When the report shows a problem, the related tools fix it: the Missing Value Analyzer for blanks, the CSV Cleaner for spaces and headers, and the Duplicate Row Finder for repeated rows.',
    ],
  },
};

export default copy;
