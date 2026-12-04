import type { ToolCopy } from '../types';

/** CSV Charts: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'CSV to Chart: Bar, Line and Scatter Charts Online | YappyKit',
  seoDescription:
    'Make a bar, line or scatter chart from the columns of a CSV or Excel file, then save it as a PNG or SVG image. The file is read in your browser and never uploaded.',
  heroTitle: 'CSV Charts',
  heroNote:
    'Open a CSV, TSV or Excel file, pick a chart and its columns, and save the chart as a PNG or SVG image.',
  content: {
    howItWorks: [
      'The file is read in a background worker on this device. The chart is built from the columns you pick and drawn as an SVG on this page.',
      'A bar chart adds up rows by category: a count of rows, or the sum or the average of a number column. Bars are sorted largest first. Past 19 categories the rest are combined into one Other bar.',
      'A line chart draws one point per row in file order. A scatter chart puts one number column across and another up. Rows whose value is not a number are left out, and the page says how many.',
    ],
    steps: [
      'Choose a CSV, TSV or Excel file, drop it on the box, or paste it. Try sample data loads a small orders table.',
      'Pick the chart: bar for a total per category, line for values in order, scatter for one number against another.',
      'Pick the columns. For a bar chart, also pick whether the bars count rows or add up or average a column.',
      'Save the chart as a PNG for documents and slides, or as an SVG to edit or scale.',
    ],
    tips: [
      'For a line over time, sort the file by date first with Sort & Filter Data. The line follows the order of the rows.',
      'Average of a column is the mean of the rows in each category, and the Other bar is the mean of all its rows, not an average of averages.',
      'A line chart with more than 1,000 rows is drawn from an even sample of 1,000 points, so it stays readable.',
      'The PNG is saved at twice the screen size, so it stays sharp on slides and high-density screens.',
    ],
    faqs: [
      {
        q: 'Why are some rows left out of my chart?',
        a: 'Their value cell was not a number, such as n/a or a blank. The page says how many rows were left out. The CSV Analyzer lists the values in a column that are not numbers.',
      },
      {
        q: 'Can I chart several columns at once?',
        a: 'No. Each chart shows one series, which keeps it easy to read. Make one chart per column and save each one.',
      },
      {
        q: 'What colours does the saved image use?',
        a: 'The colours of the page as you see it, in light or dark mode. Switch the theme before you save to get the other version.',
      },
      {
        q: 'Is my data uploaded?',
        a: 'No. The file is read and the chart is drawn in your browser. The saved image is made there too.',
      },
    ],
  },
  article: {
    heading: 'Picking the right chart for a column of a CSV',
    paragraphs: [
      'Most questions about a table fit one of three charts. How much does each group have? That is a bar chart: one bar per region, product or customer, with its length showing a total. How does a value move from row to row? That is a line chart, usually with the rows in date order. Does one number go up when another does? That is a scatter chart, with one column across and the other up. This tool draws those three, from any CSV, TSV or Excel file, without a spreadsheet and without uploading the file.',
      'A bar chart groups the rows by the category column and gives each group one bar. The bar can count the rows in the group, add up a number column, or average it. Bars are sorted with the largest at the top, because a ranked list is what a bar chart is best at. When there are more than 19 categories, the largest 19 get their own bar and the rest are combined into one bar called Other, with the number of categories it holds. For an average, the Other bar is the mean of all its rows, which is the correct figure, and not the mean of the other averages, which is not.',
      'A line chart draws every row as one point, in the order of the file, and joins the points. The label column gives the labels along the bottom, such as a date for each row. The line does not sort the rows, so sort the file by date first if the export is not in order. A file with more than 1,000 rows is drawn from an even sample of 1,000 rows, because more points than the chart has pixels only blur the line. A scatter chart needs a number in both columns. Its horizontal axis spans the data, not zero, so a scatter of years is not squashed against one edge.',
      'Rows whose value is not a number are left out of every chart, and the page says how many. A placeholder such as n/a or an empty cell cannot be drawn honestly, and drawing it as zero would invent a value. If the count is higher than you expect, the CSV Analyzer shows which values in the column are not numbers. Numbers with thousands separators, such as 1,250, are read correctly.',
      'The chart uses the page\'s own colours and follows light and dark mode. Save it as a PNG, drawn at twice the screen size so it stays sharp in a slide, or as an SVG, which scales to any size and opens in a vector editor or a browser. Both files carry the chart title and the axis names taken from your column headers. The file is read in a background worker, files up to 200 MB are accepted, and nothing leaves your device.',
    ],
  },
};

export default copy;
