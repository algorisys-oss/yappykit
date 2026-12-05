import type { ToolCopy } from '../types';

/** Odd and even pages: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Odd and Even PDF Pages: Print Double-Sided by Hand | YappyKit',
  seoDescription:
    'Split a PDF into its odd pages and its even pages, as two files, to print both sides on a one-sided printer. Runs in your browser; the PDF is not uploaded.',
  heroTitle: 'Odd and Even Pages of a PDF',
  heroNote:
    'Make one PDF of the odd pages and one of the even pages, so a one-sided printer can print on both sides. The file stays in this browser tab.',
  content: {
    howItWorks: [
      'Printing on both sides by hand is called manual duplex. You print every odd page, put the printed stack back in the printer, then print every even page on the backs. This tool makes the two files that job needs.',
      'Choose Both to get two downloads, or Odd or Even for one. The even file can run in reverse order, for printers that stack their output the other way up, and can get a blank last page when the document has an odd number of pages.',
      'Pages are copied, not redrawn, so the printout is as sharp as the original. Nothing is uploaded.',
    ],
    steps: [
      'Choose a PDF, or paste one with Ctrl+V.',
      'Leave Pages to take on Both, and set the even-page options for your printer.',
      'Press Make the two files and download both.',
      'Print the odd file, put the stack back in the tray, then print the even file.',
    ],
    tips: [
      'Test with a four-page document first. Printers differ in which way up the paper must go back in, and a test costs two sheets instead of fifty.',
      'If page 2 lands on the back of the last sheet instead of the first, turn on Even pages in reverse order and print the even file again.',
      'With an odd page count, keep Add a blank back on. The even file then has as many pages as the odd one, so every back lines up with its front.',
      'Some printer drivers have a manual duplex option of their own. This tool is for those that do not, or for printing from a phone or a print shop machine.',
    ],
    faqs: [
      {
        q: 'How do I print double-sided on a printer that only prints one side?',
        a: 'Make the odd and even files here. Print the odd file. Take the printed pages, turn the stack so the blank sides will be printed, put it back in the tray and print the even file.',
      },
      {
        q: 'Which way do I put the paper back in?',
        a: 'That depends on the printer, and the manual or a quick test is the only sure answer. Draw a small arrow on the first sheet before the first run. After it, you can see which way up and which edge first the printer took it.',
      },
      {
        q: 'What if my document has an odd number of pages?',
        a: 'Then the last sheet has no back. Add a blank back puts an empty page at the end of the even file, so both files have the same number of sheets and the backs stay in step.',
      },
      {
        q: 'Why would I reverse the even pages?',
        a: 'Depending on how a printer stacks and feeds paper, the sheet carrying page 1 can go through the second run last instead of first. The backs must then run backwards to match, so page 2 is printed last.',
      },
    ],
  },
  article: {
    heading: 'Manual duplex printing, and why the order of the even pages matters',
    paragraphs: [
      'A printer that prints on one side only can still produce a double-sided document. You print the fronts, feed the same sheets back in, and print the backs. The fronts of a document are its odd pages, 1, 3, 5 and so on, and the backs are its even pages. So the job needs two print runs: one of the odd pages and one of the even pages. Many printer dialogs can do this, but plenty cannot, and phones and shared print stations almost never offer it.',
      'Splitting by odd and even is easy. Getting the backs onto the right fronts is the part that goes wrong. After the first run, the printed sheets sit in the output tray in an order that depends on the printer, and when you put them back, the tray feeds them in an order that depends on the printer too. If the sheet with page 1 on it goes through first, the even pages are needed in their normal order: 2, 4, 6. If it goes through last, they must run backwards: 6, 4, 2. No file can know which, so the tool offers both and a short test tells you.',
      'An odd page count adds one more trap. A five-page document makes three fronts but only two backs, so the second run has one sheet fewer than the stack in the tray. Every back then lands one sheet out, or the printer stops with a sheet left over. The fix is a blank sixth page. With Add a blank back on, the even file gets an empty page the size of page five, at the end, or at the start when the even pages are reversed, which is where the back of the last sheet then falls.',
      'The two files are made with pdf-lib by copying pages, not by redrawing them, so the printout matches what a direct print would give. The files never leave your browser. A turn stored in a page stays with it, so landscape pages print the way they show on screen.',
      'The limits are physical rather than digital. The tool cannot know how your printer feeds paper, so try a short document first and mark the top of the first sheet. Thin paper may show the front through the back, and a jammed sheet in the second run means starting that run again from the jammed page.',
    ],
  },
};

export default copy;
