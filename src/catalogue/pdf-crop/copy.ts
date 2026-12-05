import type { ToolCopy } from '../types';

/** Crop PDF Pages: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Crop PDF Pages Online, Free | YappyKit',
  seoDescription:
    'Crop the pages of a PDF by dragging a box on the page or typing how much to trim from each side, for every page or only some. In your browser, no upload.',
  heroTitle: 'Crop PDF Pages',
  heroNote:
    'Trim the edges off the pages of a PDF: drag a box on the page, or type how many millimetres to cut from each side, for every page or only the ones you pick. Nothing is uploaded.',
  content: {
    howItWorks: [
      'Cropping sets each page\'s crop box, the part of the page that viewers show and printers print. The rest of the page is hidden from view.',
      'The trimmed area is hidden, not deleted. Its content is still inside the file, and anyone with a PDF editor can widen the crop box again and see it.',
      'The box is measured from the page as it shows on screen, so cropping the top of a page saved sideways with a rotation setting trims the top you see.',
    ],
    steps: [
      'Choose a PDF, drop it on the file box, or paste one with Ctrl+V.',
      'Drag across the page to draw the area to keep, or type how much to trim from each side.',
      'Choose every page or some pages, and check the size in the summary.',
      'Press Download PDF.',
    ],
    tips: [
      'Use the page box above the preview to check the crop on another page before downloading. The same margins are trimmed from each chosen page.',
      'Typed margins are exact; a drag is rounded to half a millimetre.',
      'Scanned pages often have a dark border from the scanner lid. A few millimetres off each side removes it.',
    ],
    faqs: [
      {
        q: 'Is the cropped part deleted?',
        a: 'No. It is hidden. The content is still in the file, so cropping does not make the file smaller and is not a way to remove private information. Anyone with a PDF editor can undo the crop. To remove words for good, use a redaction tool that deletes them.',
      },
      {
        q: 'Can I get the cropped part back?',
        a: 'Yes. Because nothing was deleted, opening the cropped file in a PDF editor and resetting the crop box brings it all back.',
      },
      {
        q: 'Does the text stay selectable?',
        a: 'Yes. Nothing is redrawn or turned into a picture: only the visible window on the page changes. Links and form fields inside the kept area still work.',
      },
      {
        q: 'Is my PDF uploaded?',
        a: 'No. The pages are cropped inside this browser tab, and the result is saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'Crop a PDF page, and what cropping really does',
    paragraphs: [
      'Cropping a PDF is how you remove a wide white border, a scanner\'s dark edge, a printer\'s crop marks or a header you do not need. It also helps when reading on a phone: a page with wide margins cropped tight shows its text larger. This tool crops all the pages of a PDF, or only the ones you pick, to an area you draw or type.',
      'There are two ways to set the area, and they edit the same four numbers. Drag across the page in the preview to draw the box to keep; the parts outside it are shaded. Or type how many millimetres to trim from the top, bottom, left and right, which is better when you need it exact. The preview shows the original page with the kept area outlined, and the page box above it lets you look at any other page. The same trims apply to every chosen page, measured from that page\'s own edges.',
      'A PDF page has several boxes, and the crop box is the one viewers show and printers print. Cropping here moves that box and nothing else. The content outside it is hidden from view, not deleted: it is still in the file, it still counts towards the file size, and anyone with a PDF editor can widen the crop box again and see it. That makes cropping safe to undo, and it also means cropping is not a way to remove private information.',
      'Because only the box moves, text stays selectable and sharp, links and form fields inside the kept area keep working, and the pages are not re-drawn. The trims are measured from the page as a viewer shows it, so on a page saved sideways with a rotation setting, trimming the top trims the top you see.',
      'The limits. Hidden content is not removed, so do not use cropping to redact. Each chosen page gets the same trims in millimetres, so pages of different sizes are trimmed by the same amounts rather than to the same size. The page size reported to a printer becomes the cropped size. A password-protected PDF has to be unlocked first.',
    ],
  },
};

export default copy;
