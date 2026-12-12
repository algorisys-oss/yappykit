import type { ToolCopy } from '../types';

/** Bulk QR Code Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Bulk QR Code Generator: CSV to ZIP, Free, No Upload | YappyKit',
  seoDescription:
    'Make hundreds of QR codes at once from a list or a CSV, named after a column you choose, and download them as a ZIP of PNG or SVG files. Nothing is uploaded.',
  heroTitle: 'Make QR codes in bulk',
  heroNote:
    'Paste a list of links, or open a CSV. You get one QR code per row, named the way you choose, in a single ZIP. The codes are made on your device, and they never expire.',
  content: {
    howItWorks: [
      'Paste one link or text per line, or open a CSV file. For a CSV, choose the column the codes should hold, and the column to name the files by: a table number, a product code, a person’s name. Without a name column, files are numbered by their line in the list.',
      'Choose where the codes will be used. That sets the error correction, the share of a code a scanner can rebuild if part of it is scratched or covered. Printed small gets the least, so the squares stay large. Must survive damage gets the most. If a code has room for more correction at no extra size, it gets it.',
      'Every code is drawn in the background and packed into one ZIP. PNG files are about 1,000 pixels across, which prints sharp at about 8 cm. SVG files are drawn as shapes, so they stay sharp at any size.',
      'A row that cannot become a code does not stop the batch. Text longer than a QR code can hold is listed with its line number, and every other code is still made.',
    ],
    steps: [
      'Paste the list, or open a CSV or text file.',
      'For a CSV, choose “CSV with columns”, then the column the codes hold and the column to name files by.',
      'Choose where the codes will be used, and PNG or SVG.',
      'Scan the sample code with your phone, then press Make the ZIP and download it.',
    ],
    tips: [
      'Shorter links make simpler codes that scan faster and print smaller. If your links are long, shorten them before you make the codes.',
      'Keep a white border around each code when you print it. Scanners need it, and every file here already has one.',
      'Use a name column that is unique, like a table number or an SKU. Duplicates are kept apart with -2, -3 at the end, but a unique name is easier to match to its label.',
      'Test one printed code at its real size before you print hundreds.',
    ],
    faqs: [
      {
        q: 'How do I make many QR codes at once?',
        a: 'Paste one link per line, or open a CSV, then press Make the ZIP. You get one code per row in a single ZIP file. Up to 1,000 codes can be made at a time.',
      },
      {
        q: 'Can the files be named after a column in my CSV?',
        a: 'Yes. Choose “CSV with columns”, then pick the column under “Name the files by”. Characters a file system refuses, like slashes and colons, become dashes. Rows with an empty name are numbered by their line instead.',
      },
      {
        q: 'Do these QR codes expire?',
        a: 'No. Each code holds your text or link directly. There is no redirect service in between, so nothing can be switched off, tracked or charged for later.',
      },
      {
        q: 'Is my list uploaded?',
        a: 'No. The list is read and the codes are drawn inside this browser tab. No request carries your data, which you can check on the Network tab of your browser’s developer tools.',
      },
      {
        q: 'PNG or SVG?',
        a: 'PNG if the codes are going into a document, a website or an email. SVG if they are going to a printer or a designer, because SVG stays sharp at any size.',
      },
    ],
  },
  article: {
    heading: 'One code per row, and what to do with the rows that do not fit',
    paragraphs: [
      'Bulk QR codes come up in the same few jobs: a code for each table in a restaurant, each product on a shelf, each asset in an office, each guest at an event. The data is almost always a spreadsheet already, with one column of links and one column that says what each link is. So this page reads that spreadsheet as it is, and asks you which column is which.',
      'Names matter more than they seem. A ZIP of five hundred files called qr-001.png to qr-500.png is correct and almost useless, because someone then has to match each file to its label by hand. Naming the files after the table number or the SKU means the file for table 14 is called 14.png. If two rows have the same name, the second becomes 14-2.png rather than replacing the first.',
      'A QR code holds at most 2,953 bytes, and less at higher error correction. A long link with tracking parameters can pass that. When a row is too long, this page lists it with its line number and the reason, and makes every other code anyway. One bad row should not cost you the other 499.',
      'Error correction is chosen from where the codes will be used, as on the single QR code page. Low correction keeps the squares large, which helps a small sticker scan from a distance. High correction lets a scanner rebuild up to 30% of a code, which helps on a menu that gets wiped down every night. The sample shows the first code at your setting, so you can scan it before you make the batch.',
      'Everything happens in your browser. That matters more for bulk codes than for one: a list of five hundred guest names or internal asset links is exactly the kind of data you should not paste into a website that sends it to a server. Here it stays on your device, and the codes never depend on a service that might disappear.',
    ],
  },
};

export default copy;
