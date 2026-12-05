import type { ToolCopy } from '../types';

/** Add a Date to a PDF: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Add a Date Stamp to a PDF Online, Free | YappyKit',
  seoDescription:
    'Stamp today\'s date, or any date, on a PDF in the format you need, such as Received 5 December 2026, at the corner you choose. Runs in your browser, no upload.',
  heroTitle: 'Add a Date to a PDF',
  heroNote:
    'Stamp today\'s date or a date you choose on every page, or only the first, in the format and corner you pick, with optional words such as Received. Nothing is uploaded.',
  content: {
    howItWorks: [
      'Today means the date on your device\'s clock, where you are. It is read as a calendar day, so a stamp made just after midnight shows the new day and not the day before.',
      'The date is written in the format you pick and drawn in Helvetica on top of the page, about 10 mm from the edges of the page as it shows on screen.',
      'The stamp is added in a background worker in this tab. The preview shows the real output for the page you choose.',
    ],
    steps: [
      'Choose a PDF, drop it on the file box, or paste one with Ctrl+V.',
      'Keep Today, or pick another date.',
      'Choose a format, add words before the date if you want them, and pick the corner and the pages.',
      'Check the summary and the preview, then press Download PDF.',
    ],
    tips: [
      'For incoming post or invoices, "Received" on the first page only, top right, is the usual stamp.',
      'Use the ISO format, 2026-12-05, when the reader may be in another country: day-first and month-first dates are easy to misread.',
      'To stamp several files, open each one in turn; the settings stay as you left them.',
    ],
    faqs: [
      {
        q: 'Is the date stamp proof of when I received the document?',
        a: 'No. It is text you chose, drawn on the page, and anyone can stamp any date. For proof, rely on the email or upload record, or a signature service.',
      },
      {
        q: 'Why does 05/12/2026 mean different things?',
        a: 'Most of the world writes the day first (5 December), the United States writes the month first (12 May). The format list says which is which, and the ISO format avoids the question.',
      },
      {
        q: 'Can I add a time as well?',
        a: 'Not as a time of day. You can type one in the words before the date, for example "Received 14:30", and it is printed as typed.',
      },
      {
        q: 'Is my PDF uploaded?',
        a: 'No. The stamp is added inside this browser tab, and the stamped copy is saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'A date stamp for a PDF, the way a rubber stamp works on paper',
    paragraphs: [
      'Offices have long stamped paper with the date it arrived: Received 5 December 2026 in the top corner of the first page. Invoices, letters and forms that now arrive as PDFs often need the same mark, for a filing system, an approval chain or a deadline. This tool adds a date to the pages of a PDF without printing it out.',
      'You choose the date, the format and the place. Today is the default. Another date can be picked from the calendar, for example the day a letter was actually delivered. The formats are written out with an example: 5 December 2026, December 5, 2026, 2026-12-05, 05/12/2026 with the day first, 12/05/2026 with the month first, and 05.12.2026. Optional words go in front of the date, such as Received, Approved or Paid. The stamp can go on every page or only the first.',
      'Today is read as a calendar date from your device\'s clock, in your own time zone. That sounds obvious, but a common mistake in date tools is to convert to universal time first, which turns the evening of the 5th into the 6th, or the early morning of the 6th into the 5th, for anyone far from London. The date here is the day your own calendar shows.',
      'The stamp is placed from the page as a viewer shows it, so a scanned page saved sideways with a rotation setting still gets its date upright in the corner you picked. It is drawn on top of the page, and everything else stays as it was, including selectable text, links and form fields. The preview is made from the real output.',
      'The limits. The stamp is plain black Helvetica text at 10 points, about 10 mm from the edge, with no box, colour or rotation. It proves nothing about when a document arrived: it is text anyone could type. A time of day is not filled in automatically. Helvetica in a PDF covers Western European letters only, so other characters in the words before the date print as ?, and the page warns first. A password-protected PDF has to be unlocked first.',
    ],
  },
};

export default copy;
