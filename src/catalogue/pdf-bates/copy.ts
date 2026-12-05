import type { ToolCopy } from '../types';

/** Bates Numbering: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Bates Numbering for PDF Online, Free | YappyKit',
  seoDescription:
    'Stamp Bates numbers such as ABC000001 on every page of a PDF, with your own prefix, suffix, start number and padding. Runs in your browser; the file is not uploaded.',
  heroTitle: 'Bates Numbering for PDF',
  heroNote:
    'Give every page of a PDF its own identifier, such as ABC000001, with a prefix, zero-padded number and suffix of your choice. The file stays on your device.',
  content: {
    howItWorks: [
      'Each page gets one label: your prefix, then the page\'s number padded with zeros to the width you set, then your suffix. The first page gets the start number and each page after it counts up by one.',
      'The label is drawn on top of the page in Helvetica, at the corner you pick, measured from the page as it shows on screen. Everything already on the page stays as it was.',
      'The work happens in a background worker in this tab. The preview is the real output for the page you choose.',
    ],
    steps: [
      'Choose a PDF, drop it on the file box, or paste one with Ctrl+V.',
      'Type the prefix, for example the case or client code, and a suffix if you use one.',
      'Set the start number and the number of digits. To continue a set, start one after the last number you used.',
      'Check the first and last number in the summary, then press Download PDF.',
    ],
    tips: [
      'The summary gives the number the next document should start at. Write it down in your production log before you close the page.',
      'Six digits allow 999,999 pages per prefix, which is the usual choice. A number that grows past the digits is printed in full, never cut short.',
      'Bottom right is the usual place, because it rarely covers text and is quick to find when flicking through paper.',
    ],
    faqs: [
      {
        q: 'What is Bates numbering for?',
        a: 'It gives every page in a set of documents a unique, ordered identifier. Lawyers use it in discovery, the exchange of documents before a trial, so that anyone can point to an exact page, such as ABC000417, and nobody can quietly add or remove pages.',
      },
      {
        q: 'How do I number several PDFs as one set?',
        a: 'Number the first file, note the "next document starts at" number in the summary, and use it as the start number for the next file. Or merge the files first with Merge PDFs and number them in one pass.',
      },
      {
        q: 'Does this certify the documents?',
        a: 'No. A Bates number is printed text. It makes pages easy to cite and missing pages easy to spot, but it is not a signature, a seal or tamper protection. Follow the rules of your court or firm for how productions must be prepared.',
      },
      {
        q: 'Is my PDF uploaded?',
        a: 'No. The numbering happens inside this browser tab, and the result is saved straight to your device. Nothing about the documents is sent anywhere.',
      },
    ],
  },
  article: {
    heading: 'What Bates numbers are, and how to add them to a PDF',
    paragraphs: [
      'Bates numbering is named after the Bates Automatic Numbering Machine, a hand stamp from the 1890s that printed a number and moved on by one each time it was pressed. Law offices used it to number every sheet of paper in a case. The idea outlived the machine: in legal discovery, when the two sides of a case hand each other documents, every page gets a unique, ordered identifier, and the documents are cited by those numbers from then on.',
      'A Bates number usually has three parts. A prefix names the matter, the client or the party producing the documents, such as SMITH or ABC. The number is padded with zeros to a fixed width, so ABC000001 and ABC000417 line up and sort correctly as text. An optional suffix can mark a volume or a confidentiality level, such as -CONF. This tool builds exactly that: prefix, padded number, suffix, one per page, counting up from the start number you give.',
      'Continuing a set is the common case. A production often spans many files, and the numbers must run on without gaps or repeats. The summary under the controls shows the first and last numbers this file will get, and the number the next file should start at. If the number grows past the padding you chose, for example the thousandth page with three digits, it is printed in full rather than cut short, because two pages must never share a number.',
      'The label is placed from the page as a viewer shows it. A scanned page saved sideways with a rotation setting, or a page with a crop box, still gets its number upright and inside the visible area, at the corner you picked. The preview is the real output for the page you choose, drawn from the new file. Everything else on the page, including its text, links and form fields, is left as it was.',
      'The limits. Labels are Helvetica at 10 points in black, about 10 mm from the edge; size, colour and distance are fixed. Helvetica in a PDF covers Western European letters only, so other characters in a prefix print as ? and the page warns before you download. There is no endorsement line, date or second label per page, and no logging; keep your own production log. A password-protected PDF has to be unlocked first. Check your court\'s or firm\'s rules for how a production must be numbered.',
    ],
  },
};

export default copy;
