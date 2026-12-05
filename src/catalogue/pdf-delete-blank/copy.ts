import type { ToolCopy } from '../types';

/** Remove Blank Pages from a PDF: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Remove Blank Pages from a PDF: Find and Delete Empty Pages | YappyKit',
  seoDescription:
    'Find the blank pages in a PDF, including nearly blank scans with specks of dust, check them, and remove them. Runs in your browser; nothing is uploaded.',
  heroTitle: 'Remove Blank Pages from a PDF',
  heroNote:
    'The tool looks at every page, shows you the ones that are blank, and removes them once you agree. The PDF stays in this browser tab.',
  content: {
    howItWorks: [
      'Each page is drawn small, about 400 pixels on its long edge, and the tool measures how much of it is ink. A page where less than 0.1% is ink counts as blank.',
      'Scanned blank pages are rarely pure white, so the measure allows for that. Ink is judged against the page’s own paper colour, lone specks of dust are ignored, faint show-through from the other side is too light to count, and a thin band round the edge, where scanner shadows fall, is left out.',
      'The pages it finds are shown with a tick each. Untick any you want to keep, then remove the rest. Nothing is uploaded at any point.',
    ],
    steps: [
      'Choose a PDF, or paste one with Ctrl+V.',
      'Wait while every page is checked.',
      'Look at the pages found and untick any you want to keep.',
      'Press Remove and download the PDF.',
    ],
    tips: [
      'A page that carries only a page number or a short header can measure as blank. Look at the pictures before you remove anything.',
      'Pages printed white on a dark background are never counted as blank.',
      'After interleaving front and back scans, run this to drop the empty backs of one-sided sheets.',
      'Pages are removed by copying the rest into a new PDF, so the pages you keep lose no quality.',
    ],
    faqs: [
      {
        q: 'How does the tool decide a page is blank?',
        a: 'It draws the page at low resolution and counts the pixels that are clearly darker than the paper, ignoring lone specks and the edges of the sheet. If less than 0.1% of the page is ink, it is listed as blank.',
      },
      {
        q: 'Will it remove a scanned blank page that has some dust or a grey tint?',
        a: 'Usually, yes. Grey paper is measured against itself, not against white, and isolated dark specks do not count as ink. A heavy smudge or a fold line can push a page over the threshold, in which case it is not listed.',
      },
      {
        q: 'Could it remove a page I need?',
        a: 'Only if you let it. Every page it finds is shown with a tick, and nothing is removed until you press the button. A page with only a page number on it may be found; untick it to keep it.',
      },
      {
        q: 'Is my PDF uploaded?',
        a: 'No. Pages are drawn and measured in your browser, and the new PDF is written there too.',
      },
    ],
  },
  article: {
    heading: 'How to tell a blank page from a nearly blank one',
    paragraphs: [
      'Blank pages get into PDFs in predictable ways. A double-sided scan of single-sided sheets puts an empty back after every page. A Word document ends with a stray page break. A report has pages that were left blank so chapters start on the right. Removing them by hand means scrolling through the whole file and noting page numbers. This tool does the looking for you, then lets you confirm.',
      'Checking whether a page is blank sounds trivial: is every pixel white? For a page made on a computer, that nearly works. For a scanned page it fails almost every time. Scanned paper is light grey rather than white, dust leaves dark specks, the lid casts a shadow along one edge, and print on the other side shows faintly through thin paper. A pure-white test would call none of those pages blank.',
      'So the measure here is ink coverage, with allowances for each of those. The page is drawn at about 400 pixels on its long edge. The paper colour is taken as the brightness that 90% of the page is darker than or equal to, and a pixel counts as ink only when it is darker than three quarters of that. Show-through is usually lighter than that line. A dark pixel with no dark neighbour is treated as a speck and ignored, since even small text at this size makes strokes at least two pixels wide. A band of 4% round each edge is not measured, which takes care of scanner shadows and punch holes. Finally, if less than 0.1% of what remains is ink, the page counts as blank. A page with three short lines of text measures around 0.5%.',
      'A threshold is a judgement, and it can be wrong in both directions. A page with only a page number may fall under it, and a blank scan with a heavy smudge may rise above it. That is why the tool never removes anything on its own. It shows each page it found with a tick, and you untick any page you want to keep. A page that is dark all over, such as a full-page photo, is never listed.',
      'The pages that stay are copied into a new PDF with pdf-lib, unchanged, so they keep their text and image quality. As with the other page tools, bookmarks are not carried over and fillable forms stop being fillable. Links to removed pages are dropped. A password-protected PDF must be unlocked first.',
    ],
  },
};

export default copy;
