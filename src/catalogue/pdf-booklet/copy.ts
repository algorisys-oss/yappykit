import type { ToolCopy } from '../types';

/** PDF Booklet Maker: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'PDF Booklet Maker: Print a Folded Booklet, Free | YappyKit',
  seoDescription:
    'Turn a PDF into a saddle-stitched booklet: pages padded to a multiple of 4 and ordered for double-sided printing, ready to fold and staple. In your browser, no upload.',
  heroTitle: 'PDF Booklet Maker',
  heroNote:
    'Reorder a PDF so that, printed double-sided, folded in half and stapled, it reads as a booklet. Blank pages are added where needed. Nothing is uploaded.',
  content: {
    howItWorks: [
      'Each printed sheet carries four pages of the booklet, two on each side. The pages are put in the order that makes a stack of folded sheets read 1, 2, 3 and on. For 8 pages the printed sides are 8 and 1, 2 and 7, 6 and 3, then 4 and 5.',
      'A booklet needs a multiple of 4 pages, so blank pages are added at the back where needed. A 10-page document becomes 12 pages, with pages 11 and 12 left blank.',
      'Each page is scaled to fit half of a sideways A4 or Letter sheet, as vector drawing instructions rather than pictures, so the text stays sharp.',
    ],
    steps: [
      'Choose a PDF, drop it on the file box, or paste one with Ctrl+V.',
      'Pick the paper you will print on.',
      'Press Download PDF.',
      'Print every page double-sided with "flip on short edge" at actual size, fold the stack in half, and staple along the fold.',
    ],
    tips: [
      'Print the first sheet on its own first, to check your printer flips the way you expect.',
      'A4 sheets fold to A5 pages; Letter sheets fold to 5.5 by 8.5 inch pages.',
      'For more than about 40 pages, the stack gets too thick to fold neatly. Cut the document in two with Split a PDF and make two booklets.',
    ],
    faqs: [
      {
        q: 'Which double-sided setting do I choose?',
        a: 'Flip on short edge, sometimes called short-edge binding. The sheets are landscape, so the paper has to turn over along its short side for the back to come out the right way up. With "flip on long edge" every back side prints upside down.',
      },
      {
        q: 'My printer only prints on one side. Can I still make a booklet?',
        a: 'Yes. Print the odd pages of the downloaded file (1, 3, 5 and on), put the stack back in the paper tray turned over, then print the even pages. Test with one sheet first, because printers feed paper differently.',
      },
      {
        q: 'Why were blank pages added?',
        a: 'One folded sheet makes four booklet pages, so a booklet always has a multiple of 4 pages. The blanks go at the very end, where a reader expects empty pages, rather than in the middle.',
      },
      {
        q: 'Is my PDF uploaded?',
        a: 'No. The booklet is made inside this browser tab, and the result is saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'How to print a PDF as a folded, stapled booklet',
    paragraphs: [
      'A saddle-stitched booklet is the simplest kind of bound document: sheets of paper stacked, folded in half and stapled through the fold. Programmes, zines, order-of-service sheets, menus and short manuals are made this way. The catch is the page order. Each sheet carries four pages of the booklet, and they are not neighbours: in an 8-page booklet, the outer sheet holds pages 8 and 1 on one side and 2 and 7 on the other. This tool works out that order and lays the pages out ready to print.',
      'The order follows a simple pattern. For a booklet of n pages, the front of the first sheet has page n on the left and page 1 on the right; its back has page 2 on the left and page n minus 1 on the right. The next sheet in moves one step inwards from both ends. For 8 pages, the printed sides are 8 and 1, 2 and 7, 6 and 3, then 4 and 5. Because one sheet makes four pages, the page count is first rounded up to a multiple of 4 with blank pages at the end, so a 10-page document becomes a 12-page booklet with two blank pages at the back. The order is listed on the page, sheet by sheet.',
      'To print it, send the downloaded file to the printer with double-sided printing set to "flip on short edge" (some printers call it short-edge binding) and the scale at actual size. Keep the printed sheets in the order they come out, fold the whole stack in half, and staple twice along the fold from the outside. A long-arm stapler makes this easy; a normal stapler opened flat over a cork board works too. Print one sheet first to check your printer turns the paper the way you expect. A printer without double-sided printing can still do it: print the odd pages, turn the stack over, feed it back and print the even pages.',
      'Each page is scaled to fit half of a sideways A4 or Letter sheet. A4 pages on A4 paper become A5, at about 71% of their size. Letter pages on Letter paper fit a 5.5 by 8.5 inch half at about 65%, with a little white space above and below, because Letter is a squarer shape than its half. The pages are copied with pdf-lib\'s embedPage as vector drawing instructions, not pictures, so text stays sharp and selectable. A page saved sideways with a rotation setting is placed the way a viewer shows it.',
      'The limits. Links, comments and form fields do not come across, because the sheets are new pages. There is no creep adjustment, the small shift that thick booklets need because inner sheets stick out past outer ones once folded; above about 40 pages, make two booklets instead. Paper is A4 or Letter only, the blanks always go at the end, and the pages are centred in their halves with no gutter setting. A password-protected PDF has to be unlocked first.',
    ],
  },
};

export default copy;
