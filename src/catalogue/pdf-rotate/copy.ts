import type { ToolCopy } from '../types';

/** Rotate PDF Pages: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Rotate PDF Pages: Turn Some or All Pages, No Quality Loss | YappyKit',
  seoDescription:
    'Turn chosen pages or a whole PDF by 90 or 180 degrees and save it. The turn is a page setting, so text stays text. Runs in your browser with no upload.',
  heroTitle: 'Rotate PDF Pages',
  heroNote:
    'Turn sideways or upside-down pages the right way up, one page or the whole PDF, and save the result. The file stays in this browser tab.',
  content: {
    howItWorks: [
      'Click the pages that need turning, or press All pages, and choose 90° right, 180° or 90° left. The pictures turn as you choose, so you can see the result before you save.',
      'A PDF page carries a rotation setting that viewers and printers obey. This tool changes that setting and nothing else. The page is not redrawn, so text stays text and images keep every pixel.',
      'The work happens in your browser. Nothing is uploaded.',
    ],
    steps: [
      'Choose a PDF, or paste one with Ctrl+V.',
      'Click the pages to turn, type them in Pages to rotate, or press All pages.',
      'Choose how far to turn them.',
      'Press Rotate and download the PDF.',
    ],
    tips: [
      'Turns add up. A page that was already turned 90° and gets another 90° right ends upside down, which is what you see in the preview.',
      'For pages that need different turns, rotate one group, download, then open the result and rotate the next group. Or use Reorder PDF Pages, which turns each page on its own.',
      'Type even page numbers like 2, 4, 6 to fix a scan where every back came out upside down.',
      'Bookmarks are not kept in the new file. The tool says so if the PDF has any.',
    ],
    faqs: [
      {
        q: 'How do I rotate just one page of a PDF?',
        a: 'Choose the PDF, click the page that is the wrong way round, choose the turn, and press Rotate 1 page. The other pages are left as they are.',
      },
      {
        q: 'Does rotating a PDF reduce its quality?',
        a: 'No. The tool changes the page’s rotation setting, which tells a viewer how to show it. The text, fonts and images on the page are not touched or compressed again.',
      },
      {
        q: 'Will the rotation stay when I open the file elsewhere?',
        a: 'Yes. The setting is saved in the PDF itself, so every viewer, browser and printer shows the page turned. This is different from rotating the view in a PDF reader, which is forgotten when you close it.',
      },
      {
        q: 'Is the PDF uploaded?',
        a: 'No. It is read and saved in your browser tab, and nothing is sent anywhere.',
      },
    ],
  },
  article: {
    heading: 'Why rotating a PDF page does not need to touch the page',
    paragraphs: [
      'Pages end up the wrong way round for simple reasons. A scanner feeds a landscape sheet sideways, a phone scan app guesses the orientation wrongly, or the backs of a two-sided scan come out upside down. Most PDF readers let you turn the view, but that only lasts until you close the file. To fix the page for everyone who opens it, the turn must be saved in the PDF.',
      'A PDF page has a field called Rotate that holds 0, 90, 180 or 270. It tells any viewer or printer to show the page turned clockwise by that many degrees. This tool sets that field. It does not redraw the page, convert it to an image, or compress anything again. A page of text is still a page of real text you can select and search, and a scanned photo keeps exactly the pixels it had.',
      'The turn you choose is added to the turn the page already has. If a page is stored at 90 degrees and you turn it another 90 to the right, it ends at 180. That matches what you see: the preview shows each page as it currently looks and then turns it by your choice, so what the preview shows is what the saved file will show.',
      'The new file is built by copying every page into a fresh document with pdf-lib, which is how the turned and unturned pages are written together. Links to websites stay as they were, and links to other pages in the same PDF still lead to the right page.',
      'The limits come from that copy. Bookmarks are not kept, a fillable form stops being fillable although its contents still show, and attachments and accessibility tags are not carried across. The title and author are kept. If one document needs several different turns, do them in two passes, or use the reorder tool, where each page has its own turn button. A password-protected PDF must be unlocked first.',
    ],
  },
};

export default copy;
