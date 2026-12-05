import type { ToolCopy } from '../types';

/** Add Margins to a PDF: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Add Margins to a PDF Online, Free | YappyKit',
  seoDescription:
    'Add white space around the pages of a PDF for binding, hole punching or handwritten notes. The page grows and the content keeps its size. In your browser, no upload.',
  heroTitle: 'Add Margins to a PDF',
  heroNote:
    'Add white space to the edges of every page, for binding, punching or notes. The pages grow; the content stays exactly the same size. Nothing is uploaded.',
  content: {
    howItWorks: [
      'Each page is made bigger by the margins you choose, and the new space is blank. The content is not scaled, moved within the page or re-drawn: the page boundary simply moves out around it.',
      'Margins are measured from the page as it shows on screen, so the top margin goes at the top you see even on a page saved sideways with a rotation setting.',
      'With mirroring on, the left margin moves to the right on even pages. When printed double-sided, that keeps the extra space on the spine side of every sheet.',
    ],
    steps: [
      'Choose a PDF, drop it on the file box, or paste one with Ctrl+V.',
      'Pick what the space is for, or type your own margins in millimetres.',
      'Check the new page size in the summary and the preview.',
      'Press Download PDF.',
    ],
    tips: [
      'Room to bind adds 20 mm on the spine side, enough for a ring binder, a comb or two-hole punching.',
      'Space for notes adds 50 mm on the right of every page, a common layout for marking up a draft or a script.',
      'The pages come out larger than A4 or Letter. To print them on standard paper, run the result through Resize PDF Pages, which scales each page to fit.',
    ],
    faqs: [
      {
        q: 'Why not shrink the content instead?',
        a: 'Shrinking makes the text smaller, which may not be what you want for a document you will read on screen or print at a copy shop. This tool keeps the content at 100%. If you do want a standard paper size with a margin, add the margin here, then scale with Resize PDF Pages.',
      },
      {
        q: 'Does this change the text or links?',
        a: 'No. Only the page boundary moves. Text stays selectable, links still work and form fields can still be filled in.',
      },
      {
        q: 'What does mirroring do?',
        a: 'On a double-sided print, the spine is on the left of the front of each sheet and on the right of the back. Mirroring swaps the left and right margins on even pages so the extra space is always next to the spine.',
      },
      {
        q: 'Is my PDF uploaded?',
        a: 'No. The pages are changed inside this browser tab, and the new copy is saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'Make room on a PDF page without shrinking what is on it',
    paragraphs: [
      'Many PDFs are made for screens, with text close to the edge of the page. That is fine until the file has to be bound, punched or written on. A ring binder or a comb eats the first 15 to 20 mm of the inner edge, and margin notes need somewhere to go. This tool adds blank space around every page so there is room for all of that.',
      'It works by making each page larger. A PDF page has a boundary that says how big the paper is, and that boundary moves out by the margins you choose. The content inside is not touched: not scaled, not moved within its page and not re-drawn, so text stays sharp and selectable and links still work. An A4 page with a 20 mm binding margin becomes 230 by 297 mm, and its content is exactly where it was relative to the old edges.',
      'The presets are named for the job. Room to bind adds 20 mm on the left, mirrored for double-sided printing, so the space always sits on the spine side. Space for notes adds 50 mm on the right of every page. Even border adds 15 mm all round. Or type your own margin for each side, in millimetres. Margins are measured from the page as a viewer shows it, so a page saved sideways with a rotation setting gets its top margin at the top you see.',
      'If a page was already cropped, hiding part of its content, the hidden part stays hidden: the new space is painted white rather than uncovering what was cut away. The summary shows the new size of page 1, and the preview is drawn from the real output.',
      'The limits. Pages come out bigger than they started, so a file of A4 pages is no longer A4. Printing at actual size on A4 paper would then cut off the edges; print with "fit to page", or scale the result with Resize PDF Pages. The new space is always white, and the same margins go on every page apart from the mirroring. A password-protected PDF has to be unlocked first.',
    ],
  },
};

export default copy;
