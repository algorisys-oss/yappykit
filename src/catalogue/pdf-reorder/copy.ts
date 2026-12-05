import type { ToolCopy } from '../types';

/** Reorder PDF Pages: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Reorder PDF Pages: Drag to Rearrange, Rotate or Remove | YappyKit',
  seoDescription:
    'Rearrange the pages of a PDF by dragging them or with arrow buttons, and turn or remove pages on the way. Text stays text. Runs in your browser, with no upload.',
  heroTitle: 'Reorder PDF Pages',
  heroNote:
    'Drag pages into a new order, or move them with the arrow buttons, then turn or remove any page and save. The PDF stays in this browser tab.',
  content: {
    howItWorks: [
      'Every page shows as a picture with four buttons: move earlier, move later, turn right and remove. On a computer you can also drag a page onto the spot where it should go.',
      'The buttons work from the keyboard too. Tab to a page’s arrow and press Enter or Space to move it one place; the focus stays on the button, so you can keep pressing.',
      'When you save, the pages are copied into a new PDF in the order on screen. Nothing is redrawn, so text stays selectable and images keep their quality. The file is never uploaded.',
    ],
    steps: [
      'Choose a PDF, or paste one with Ctrl+V.',
      'Drag pages into place, or use the arrow buttons. Use ↻ to turn a page and ✕ to remove it.',
      'Press Save the new order and download the PDF.',
    ],
    tips: [
      'Start again puts every page back in its first order and undoes every turn and removal.',
      'A turn is saved in the page as a setting, not by redrawing it, so a turned page is exactly as sharp as before.',
      'Dragging needs a mouse or trackpad. On a phone, use the arrow buttons.',
      'For a long document where only a few pages move, the PDF splitter can be quicker: type the new order as 1-4, 9, 5-8, 10-.',
    ],
    faqs: [
      {
        q: 'How do I change the order of pages in a PDF?',
        a: 'Choose the PDF, drag each page to where it belongs or move it with its arrow buttons, and press Save the new order. The download has the pages in the order you see.',
      },
      {
        q: 'Can I also rotate and delete pages here?',
        a: 'Yes. Each page has a turn button, which turns it a quarter to the right each time, and a remove button. Both are applied when you save.',
      },
      {
        q: 'Does reordering change the content of the pages?',
        a: 'No. Pages are moved, not edited. Each page keeps its text, images, size and links to websites. Links to other pages in the same PDF follow those pages to their new place.',
      },
      {
        q: 'Is my PDF uploaded?',
        a: 'No. The PDF is opened and saved in your browser. Nothing is sent to a server.',
      },
    ],
  },
  article: {
    heading: 'Rearranging a PDF is a list edit, and should stay one',
    paragraphs: [
      'Scanned documents come out in the wrong order all the time. A page gets fed twice, an appendix ends up in the middle, a cover is scanned last. Reports assembled from several sources have the same problem. The fix should be quick: see the pages, put them in order, save. That is what this page does, and it is also why it shows every page as a picture rather than asking you to type an order.',
      'Under the surface, a PDF keeps its pages as a list of references. Reordering only has to rewrite that list. This tool builds a new document and copies the pages into it with pdf-lib in the order you set. Every page keeps its own drawing commands, fonts and images, byte for byte, so the result is exactly as sharp as the original and text can still be selected and searched.',
      'Turning a page works the same way. A PDF page has a setting that tells a viewer to show it a quarter, half or three quarters turned. The turn button changes that setting and nothing else. The page is not redrawn, so a turned scan does not get any softer, and a turned text page still has real text. Removing a page simply leaves it out of the new list.',
      'Links inside the document are kept pointing at the right pages. In a PDF, a link to page 7 refers to that page itself, not to a page number, so after a reorder the link must follow the page to its new place. The tool does that, and drops links whose page you removed.',
      'There are limits. Bookmarks are not carried into the new file, and a fillable form stops being fillable, although what was typed still shows. Attachments and accessibility tags are not copied. Dragging works with a mouse or trackpad; on a touch screen the arrow buttons do the same job. A password-protected PDF has to be unlocked first.',
    ],
  },
};

export default copy;
