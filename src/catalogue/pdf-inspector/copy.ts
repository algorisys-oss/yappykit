import type { ToolCopy } from '../types';

/** PDF Inspector: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'PDF Inspector: Version, Fonts, Metadata and Structure | YappyKit',
  seoDescription:
    'See what is inside a PDF: version, pages, sizes, metadata, fonts, images, attachments, form fields, tagging, fast web view and JavaScript. Read on your device, no upload.',
  heroTitle: 'PDF Inspector',
  heroNote:
    'Choose a PDF to see what it is made of: its version, pages, metadata, fonts, images, attachments and more. The file is read on this device and never uploaded.',
  content: {
    howItWorks: [
      'The file is parsed with the pdf-lib library in a background worker. Every object in the file is visited once, and each row in the overview is read from a real object, not guessed from the file name or size.',
      'The version comes from the %PDF line at the top of the file and from the catalog’s /Version entry. The metadata comes from the Info dictionary, and the page checks whether an XMP metadata stream is also present.',
      'Fonts are listed from the font dictionaries, and the page counts how many are not embedded. Fast web view is read from the linearization dictionary, and it only counts when the length it records still matches the file. The Structure table counts the file’s objects by type.',
    ],
    steps: [
      'Choose a PDF, drop it on the page, or paste one.',
      'Read the overview: version, pages and sizes first, then metadata, fonts and the other features.',
      'Check the rows that matter for your job, such as fonts that are not embedded or JavaScript that is present.',
      'Open the Structure table to see how many objects of each type the file holds.',
    ],
    tips: [
      'A PDF with JavaScript is not dangerous by itself, but a document that has no reason to run code should not contain any.',
      'Fonts that are not embedded are the usual cause of a PDF that prints differently from how it looks on screen.',
      'The Info dictionary often names the person and the program that made the file. Check it before you send a PDF outside your organisation.',
      'Tagged means the file has a structure tree that screen readers can follow. It does not prove the tags are good.',
    ],
    faqs: [
      {
        q: 'Is my PDF uploaded?',
        a: 'No. The file is read by JavaScript in this tab, in a background worker. Nothing is sent to a server.',
      },
      {
        q: 'What does fast web view mean?',
        a: 'A linearized PDF puts the first page and a small index at the start of the file, so a browser can show page one before the rest has downloaded. If someone edits the file later and appends changes, the length recorded in the linearization dictionary no longer matches. The page then says the file was linearized but a later edit broke it.',
      },
      {
        q: 'Why does a password-protected PDF show so little?',
        a: 'In an encrypted PDF the text, metadata and streams are scrambled. The page tree is not, so the version, page count and page sizes are still shown. Remove the password with the password tool to see the rest.',
      },
      {
        q: 'What is the Structure table?',
        a: 'A PDF is a set of numbered objects: pages, fonts, images, content streams and dictionaries. The table counts the objects in the file by type. Objects packed inside compressed object streams are counted too, because they are unpacked when the file is read.',
      },
    ],
  },
  article: {
    heading: 'Reading a PDF from the inside, row by row',
    paragraphs: [
      'Take a short report made with a script: four A4 pages, two lines of text on most of them, a blank third page. Opened here, the first rows say PDF 1.7 and 4 pages, all 595.28 by 841.89 points, which is A4. The metadata rows show the Title Sample Report, the Author Ada Example, the Creator YappyKit fixture and the Producer pdf-lib. There is no XMP stream. That is common for files made by libraries, which write only the older Info dictionary.',
      'The fonts row shows one font, Helvetica, and says it is not embedded. Helvetica is one of the 14 standard fonts that every PDF reader must supply, so the file can rely on the reader to draw it. A font outside that set that is not embedded is a warning sign: the printer or viewer will use whatever font it has instead, and line breaks can move. The images, attachments and form fields rows all read 0 for this file, and so does JavaScript.',
      'The lower rows answer questions people usually ask in a hurry. Tagged says whether the file has a structure tree with the Marked flag set, which assistive technology needs. Fast web view says whether the file is linearized. This one is not, because pdf-lib does not write linearized files. Encrypted says whether the file has a password, and a locked file stops the report after the version, the page count and the sizes, since everything else in it is ciphertext.',
      'The Structure table is the view a developer wants. It counts every object by type: 4 Page objects, 1 Pages tree, 1 Catalog, 1 Font, 3 content streams and an Info dictionary. A file with thousands of Annot objects, or hundreds of fonts, tells you something about how it was made before you open a single page.',
      'The tool has limits. It reports what the file declares and what its objects contain, and it does not check that the file follows the PDF standard, so it is not a validator. It does not decrypt locked files. It counts image objects but does not show the pictures. JavaScript is reported as present or absent, and the code is not run or shown. For a detailed view of one topic, use the separate tools for fonts, page sizes, attachments and colour.',
    ],
  },
};

export default copy;
