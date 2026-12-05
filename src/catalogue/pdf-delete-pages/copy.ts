import type { ToolCopy } from '../types';

/** Delete Pages from a PDF: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Delete Pages from a PDF: Remove Pages Online, No Upload | YappyKit',
  seoDescription:
    'Remove pages from a PDF by clicking them or typing a range like 2, 5-7. Text stays text and nothing is re-compressed. Runs in your browser, so the PDF is not uploaded.',
  heroTitle: 'Delete Pages from a PDF',
  heroNote:
    'Click the pages you do not want, or type them, and download the PDF without them. The file is read in this browser tab and is not uploaded.',
  content: {
    howItWorks: [
      'Every page of the PDF shows as a small picture. Click a page to mark it for deletion, or type page numbers and ranges in the box. Both stay in step: a click rewrites the box, and typing updates the pictures.',
      'The new PDF is built from the pages you keep, copied exactly as they were. Nothing is redrawn or compressed again, so text can still be selected and searched, and images keep their full quality.',
      'The work happens in your browser with pdf-lib, a PDF library written in JavaScript. The file never leaves your device.',
    ],
    steps: [
      'Choose a PDF, or paste one with Ctrl+V.',
      'Click each page you want to remove, or type them in Pages to delete, for example 2, 5-7.',
      'Press Delete, then download the new PDF.',
    ],
    tips: [
      'Type 10- to mean page 10 to the last page, which is quicker than clicking the end of a long report.',
      'A PDF needs at least one page, so the tool will not delete every page.',
      'Bookmarks are not carried into the new file. If the PDF has any, the tool says so before you start.',
      'A password-protected PDF must be unlocked first. The password tool can do that if you know the password.',
    ],
    faqs: [
      {
        q: 'How do I delete one page from a PDF?',
        a: 'Choose the PDF, click the page you want gone so it is marked Delete, and press Delete 1 page. Download the new PDF. The original file on your device is not changed.',
      },
      {
        q: 'Does deleting pages lower the quality of the rest?',
        a: 'No. The pages you keep are copied object for object: the same text, fonts and images. Nothing is turned into a picture or compressed again.',
      },
      {
        q: 'Is my PDF uploaded?',
        a: 'No. The PDF is read and written inside your browser tab. You can check with your browser’s network panel: nothing is sent when you choose a file.',
      },
      {
        q: 'Will links in the PDF still work?',
        a: 'Links to web addresses keep working. A link to another page of the same PDF is pointed at that page in the new file. If that page was deleted, the link is removed, since it would lead nowhere.',
      },
      {
        q: 'Why did the file not get much smaller?',
        a: 'Pages often share fonts and images. A font used on the deleted page is still needed by the pages you kept, so it stays in the file.',
      },
    ],
  },
  article: {
    heading: 'What happens to a PDF when you delete a page',
    paragraphs: [
      'A PDF keeps its pages in a list, a little like a table of contents that points at each page. Each page then points at the things it needs to draw itself: a stream of drawing commands, the fonts those commands use, and any images. Deleting a page well means building a new list without that page, and then carrying across only what the remaining pages point at. That last part is what keeps the result small and clean.',
      'This tool does exactly that with pdf-lib. It starts a new, empty document and copies each page you keep into it, together with everything that page refers to. The drawing commands are copied byte for byte, so a line of text is still a line of text you can select and search, and a photo is still the same photo at its full resolution. There is no rendering step, so there is nothing to lose.',
      'Links need extra care. In a PDF, a link to page 9 is a reference to the page object itself, and a plain page copy follows that reference and brings page 9 along, hidden outside the page list. A contents page that links to every chapter would then drag the whole book into the file. So before copying, the tool notes which page each link goes to. Afterwards it points the link at the new copy of that page, or removes the link if you deleted the page. Links to web addresses are left exactly as they were.',
      'Some things belong to the document rather than to any page, and a page copy does not carry them. The bookmark list down the side of a viewer is one. A fillable form is another: the boxes and whatever is typed in them still show on the page, but the form can no longer be filled in. Attachments, accessibility tags and links that point at a named place in the document are also left behind. The title, author, subject and keywords are copied across.',
      'The honest limits, then. The new PDF is the right pages with the right content, but without bookmarks and without a working form. If the file is protected with a password, unlock it first. And because pages share fonts and images, deleting half the pages does not always halve the file size.',
    ],
  },
};

export default copy;
