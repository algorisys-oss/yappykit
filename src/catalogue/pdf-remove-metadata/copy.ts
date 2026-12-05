import type { ToolCopy } from '../types';

/** Remove PDF Metadata: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Remove PDF Metadata: Clear Author, Title and XMP | YappyKit',
  seoDescription:
    'Remove the author, title, software and dates hidden in a PDF, and its XMP metadata. See what was there before and after. Runs on your device with no upload.',
  heroTitle: 'Remove PDF Metadata',
  heroNote:
    'Choose a PDF to see its hidden document information, then download a copy without it. The file is cleaned on this device and never uploaded.',
  content: {
    howItWorks: [
      'A PDF keeps document information in two places. The Info dictionary holds fields such as Title, Author, Creator, Producer and the creation and change dates. XMP is the same kind of information written as XML, and it can sit on the document, on pages, on images or on fonts.',
      'This tool shows what the file holds, then removes every Info field and every XMP stream. The saved file has no Info dictionary at all, so there is no empty one left to fill in.',
      'Objects that nothing in the document refers to any more are dropped too. These are often left over from earlier edits, and they can still hold old text.',
      'pdf-lib then saves a complete new file, not an update appended to the old one. Earlier revisions that a PDF editor appended to the file are therefore not carried over. The page reads the new file back and shows what is left.',
    ],
    steps: [
      'Choose a PDF, drop it on the page, or paste one.',
      'Read the fields listed under Before, such as the author and the software.',
      'Check the After list, which should be empty.',
      'Download the cleaned copy, saved as name-no-metadata.pdf.',
    ],
    tips: [
      'The Author field is often filled in from the name on the computer that made the file, without anyone typing it.',
      'Producer and Creator name the software and often its version, which says something about the machine it came from.',
      'Remove metadata as the last step. Editing the file again in another app can write new metadata into it.',
      'A PDF can carry attachments, which keep their own metadata. Check them with the attachments tool before you share.',
    ],
    faqs: [
      {
        q: 'Is my PDF uploaded to remove the metadata?',
        a: 'No. The PDF is read and saved again by JavaScript in this tab, in a background worker. Nothing is sent to a server.',
      },
      {
        q: 'What is not removed?',
        a: 'The visible text and images, the content of hidden layers, comments and other annotations, form field values, bookmarks, attachments and anything inside them, the document ID in the trailer, private application data such as PieceInfo, and metadata inside embedded images, such as EXIF in a JPEG.',
      },
      {
        q: 'Does it change how the PDF looks?',
        a: 'No. Pages, fonts and images are copied through unchanged. Only the metadata and unreferenced objects are dropped, and the file is written out again.',
      },
      {
        q: 'Does it remove earlier versions of the document?',
        a: 'Earlier revisions appended to the file are not carried over, because the copy is saved as one new file. Objects from those revisions that the current document no longer refers to are dropped.',
      },
    ],
  },
  article: {
    heading: 'What a PDF says about who made it, and how much of that this removes',
    paragraphs: [
      'Open a typical report here and the Before list might show six fields: Title "Sample Report", Author "Ada Example", Creator "YappyKit fixture", Producer "pdf-lib", and a creation date and a change date of 2026-12-05 04:37:01 UTC. None of these show on any page. Any PDF viewer’s properties window shows all of them to whoever you send the file to. The Author is often the name of the account that made the file, filled in without anyone typing it.',
      'Removing them takes one step. The tool deletes the Info dictionary from the file’s trailer, so the saved copy has no Info at all. It deletes every XMP stream as well: the document’s own and any attached to pages, images or fonts. Then it drops every object that nothing in the document refers to any more. Those orphans are often what an earlier edit left behind, such as the old text of a page that was rewritten. The After list reads the new file back, so it shows what is really in the copy you download.',
      'The copy is saved as one complete new file. Many PDF editors save changes by appending them to the end of the file, so an old title or an old author can still sit in an earlier revision near the start. pdf-lib writes every object once, from the current document, so those earlier revisions are not carried over. Nothing is uploaded. The file is parsed and written in a worker inside this tab.',
      'Metadata is only one part of what a PDF can reveal. Text on the page is not changed, nor is text in a hidden layer. Comments and their author names, form field values and bookmarks stay. Attachments stay, with whatever is inside them. The document ID in the trailer stays, and so does private application data such as PieceInfo. A photo placed in the PDF keeps any EXIF data inside its JPEG stream.',
      'So the limits are plain. This tool removes the document information fields, XMP and orphaned objects, and nothing else. It cannot open a password-protected PDF until the password is removed. If a document must reveal nothing, check its attachments, comments and images too, or print it to a new PDF from a clean machine.',
    ],
  },
};

export default copy;
