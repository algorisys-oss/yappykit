import type { ToolCopy } from '../types';

/** Watermark a PDF: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Add a Watermark to a PDF Online, Free | YappyKit',
  seoDescription:
    'Put DRAFT, CONFIDENTIAL or your own words across every page of a PDF, diagonal or straight, faint or strong. Runs in your browser; the file is not uploaded.',
  heroTitle: 'Watermark a PDF',
  heroNote:
    'Write DRAFT, CONFIDENTIAL or your own words across every page of a PDF, corner to corner or straight, as faint or as strong as you need. The file stays on your device.',
  content: {
    howItWorks: [
      'The watermark is one line of grey Helvetica text, drawn see-through on top of each page and centred on it. Diagonal runs it from the bottom-left corner towards the top-right; straight runs it across the middle.',
      'Size and strength are named for the result. Fill the page makes the text as large as fits; Faint keeps the page easy to read through it. The font size and the opacity follow from those.',
      'The text is drawn as text, not as a picture, so it stays sharp at any zoom and the file grows by a few hundred bytes. The work runs in a background worker in this tab.',
    ],
    steps: [
      'Choose a PDF, drop it on the file box, or paste one with Ctrl+V.',
      'Pick a word or type your own text.',
      'Choose the direction, the size and the strength, and check the preview.',
      'Press Download PDF.',
    ],
    tips: [
      'Faint suits a document people still need to read; Strong suits a sample nobody should mistake for the final copy.',
      'Short words make the biggest mark. DRAFT fills more of the page than DRAFT - NOT FOR CIRCULATION.',
      'For a name on each copy, such as "Copy for J. Smith", watermark the file once per person.',
    ],
    faqs: [
      {
        q: 'Can someone remove the watermark?',
        a: 'Yes. It is text added on top of the page, and anyone with a PDF editor can select it and delete it. It marks the file as a draft or as confidential; it does not protect it. To stop people opening a file, use Password-protect a PDF.',
      },
      {
        q: 'Does the watermark go behind or in front of the text?',
        a: 'In front, but see-through, so the text underneath still shows. Behind the page, it would be hidden on any page with a solid background, and a scanned page is one big picture that covers everything.',
      },
      {
        q: 'Will it print?',
        a: 'Yes. It is part of the page. Faint can look lighter on paper than on screen, so print one page to check.',
      },
      {
        q: 'Is my PDF uploaded?',
        a: 'No. The watermark is added inside this browser tab, and the result is saved straight to your device.',
      },
    ],
  },
  article: {
    heading: 'Watermark a PDF so nobody mistakes a draft for the final copy',
    paragraphs: [
      'A watermark is a large, faint word across a page: DRAFT on a contract still under negotiation, CONFIDENTIAL on a board paper, SAMPLE on a design shown to a client. Its job is to be impossible to miss without making the page unreadable. This tool adds one to every page of a PDF.',
      'There are four choices, each named for what you see. The text: pick DRAFT, CONFIDENTIAL, COPY, SAMPLE or DO NOT COPY, or type your own. The direction: diagonal runs from corner to corner, the classic look, at the angle of the page\'s own diagonal; straight runs across the middle. The size: Fill the page, Half the page, or Small, in the middle. The strength: Faint (15% opacity), Clear (30%) or Strong (50%). The font size follows from the size you chose, worked out so the whole word, its height included, stays on the page.',
      'The watermark is grey Helvetica text drawn on top of the page, see-through, so the content underneath still reads. It is placed from the page as a viewer shows it, so a page saved sideways with a rotation setting gets the mark centred and at the right angle. Because it is text and not an image, it stays sharp when zoomed and adds almost nothing to the file size. Everything else on the page, including selectable text, links and form fields, stays as it was.',
      'A watermark marks a file; it does not protect it. Anyone with a PDF editor can select the text and delete it, and a determined person can do so on every page in a minute. Use it to make the status of a document obvious, not to keep it from being copied. To keep a file from being opened at all, encrypt it with a password instead.',
      'The limits. The watermark is one line of grey Helvetica, the same on every page; colour, font, images and tiled patterns are not offered. Helvetica in a PDF covers Western European letters only, so other characters print as ? and the page warns first. Text is limited to 40 characters. A password-protected PDF has to be unlocked first.',
    ],
  },
};

export default copy;
