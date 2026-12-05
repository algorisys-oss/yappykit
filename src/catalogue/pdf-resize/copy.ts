import type { ToolCopy } from '../types';

/** Resize PDF Pages: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Resize PDF Pages: A4 to Letter and Back, Free | YappyKit',
  seoDescription:
    'Change the page size of a PDF to A4, Letter, A5 or Legal. Each page is scaled to fit and centred, and the scale is shown. Text stays text. In your browser, no upload.',
  heroTitle: 'Resize PDF Pages',
  heroNote:
    'Change every page to A4, Letter, A5 or Legal, with the content scaled to fit and centred. The page shows the scale before you download. Nothing is uploaded.',
  content: {
    howItWorks: [
      'Each page is placed on a new sheet of the paper you choose, scaled to fit as large as it can without cropping, and centred. A landscape page goes on a landscape sheet.',
      'The page is copied across as its drawing instructions, not as a picture, so text stays sharp and selectable at any zoom. Nothing is rasterised.',
      'The summary gives the scale, for example 94% for A4 onto Letter, before anything is made. The work runs in a background worker in this tab.',
    ],
    steps: [
      'Choose a PDF, drop it on the file box, or paste one with Ctrl+V.',
      'Pick the new page size.',
      'Check the scale in the summary and the preview.',
      'Press Download PDF.',
    ],
    tips: [
      'A4 and Letter are close: A4 onto Letter is 94%, Letter onto A4 is 97%. The narrow white bands that appear are the difference in shape.',
      'A4 onto A5 is 70%, so small print gets hard to read. Check the preview at the size you will print.',
      'If your printer cuts off the edges, add a margin first with Add Margins to a PDF, then resize the result.',
    ],
    faqs: [
      {
        q: 'Why is there white space at the edges?',
        a: 'A4 and Letter have different shapes: A4 is taller and narrower. Fitting one onto the other without stretching or cropping leaves a narrow band, top and bottom or left and right. Stretching would distort the text, and cropping would lose some of it.',
      },
      {
        q: 'Will links and form fields still work?',
        a: 'No. The new pages are drawn from the old ones, so the visible content comes across but links and fillable fields do not. The page warns you when the file has any. The text itself stays selectable.',
      },
      {
        q: 'Can I make the pages larger?',
        a: 'Yes. Choosing a larger paper scales the content up, for example A5 onto A4 at 141%. The text is still sharp, because it is not a picture.',
      },
      {
        q: 'Is my PDF uploaded?',
        a: 'No. The pages are rebuilt inside this browser tab, and the result is saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'Change a PDF from A4 to Letter, or Letter to A4, without distortion',
    paragraphs: [
      'Most of the world prints on A4, 210 by 297 mm. The United States and Canada print on Letter, 8.5 by 11 inches. The two are close but not the same, and a PDF made for one prints awkwardly on the other: cut off at the bottom, or shrunk by the printer with odd margins. Some portals reject a file outright if its pages are not the size they expect. This tool changes the page size of the whole document to A4, Letter, A5 or Legal.',
      'Each page goes onto a new sheet of the chosen size and is scaled to fit it as large as possible, keeping its proportions, then centred. The scale is shown before you download, because it tells you what will happen to the text. A4 onto Letter is 94%, limited by Letter\'s smaller height. Letter onto A4 is 97%, limited by A4\'s narrower width. A4 onto A5 is 70%, which halves the area and makes small print hard to read. Because the shapes differ, a thin white band is left on two sides; that is the price of not stretching or cropping anything.',
      'Pages keep their orientation. A landscape page goes onto a landscape sheet, and a page saved sideways with a rotation setting is first turned the way a viewer shows it. If a page has a crop box, only its visible part is used.',
      'The content is copied as vector drawing instructions with pdf-lib\'s embedPage, not turned into a picture. Text stays sharp at any zoom and can still be selected and searched, and the file stays close to its original size. The new pages are new objects, though, so links, comments and fillable form fields do not come across; the page warns you when the file has any.',
      'The limits. Every page goes onto the same paper size, and the content is always scaled to fit and centred: there is no crop-to-fill, no stretch and no choice of alignment. Only four paper sizes are offered: A4, Letter, A5 and Legal. Links, comments and form fields are lost, and bookmarks are not carried over. A password-protected PDF has to be unlocked first.',
    ],
  },
};

export default copy;
