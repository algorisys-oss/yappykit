import type { ToolCopy } from '../types';

/** PDF Attachments: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'PDF Attachments: List and Extract Files Embedded in a PDF | YappyKit',
  seoDescription:
    'See the files hidden inside a PDF, from the attachments panel and from paperclip notes on pages, and download each one. Read on your device, nothing is uploaded.',
  heroTitle: 'PDF Attachments',
  heroNote:
    'Choose a PDF to list the files embedded in it and download any of them. The file is read on this device and never uploaded.',
  content: {
    howItWorks: [
      'A PDF can carry other files in two places. Document attachments sit in the EmbeddedFiles list in the catalog, which viewers show in an attachments panel. File attachment annotations sit on a page, usually drawn as a paperclip or pin.',
      'The tool reads both places in a background worker. Each file is listed with its name, its description, its size and, for an annotation, the page it is on. The file data is unpacked from the PDF so that you can save it.',
      'File names come from whoever made the PDF, so they are treated as untrusted. They are shown as plain text. When you download, the name is cleaned: path parts and control characters are removed, a leading dot is dropped and the length is capped at 120 characters. The file is saved as a plain download and never opened by this page.',
    ],
    steps: [
      'Choose a PDF, drop it on the page, or paste one.',
      'Read the list of attachments, with their names, sizes and descriptions.',
      'Press Download beside the file you want.',
      'Scan the downloaded file with your antivirus before you open it.',
    ],
    tips: [
      'Invoices in the ZUGFeRD and Factur-X formats carry an XML file inside the PDF. This tool extracts it.',
      'Some viewers hide the attachments panel. If a colleague says a PDF has an attachment and you cannot see it, check here.',
      'A name ending in .exe, .js or .scr inside a PDF that came by email is a strong sign of malware. Do not open it.',
    ],
    faqs: [
      {
        q: 'Is my PDF uploaded?',
        a: 'No. The file is read by JavaScript in this tab, in a background worker. The attachments are unpacked in the same tab and saved straight to your device.',
      },
      {
        q: 'Is it safe to open an attachment?',
        a: 'Not automatically. An attachment can be any kind of file, including a program or a macro document. This tool only saves it, it never runs or opens it. Scan it before you open it, and do not open programs from a PDF you did not expect.',
      },
      {
        q: 'Why does the saved file have a different name?',
        a: 'The name stored in the PDF can contain folder paths, control characters or a leading dot that would hide the file. Those parts are removed so the file lands in your downloads folder under a visible, ordinary name.',
      },
      {
        q: 'Why does the tool find no attachments when my viewer shows a paperclip?',
        a: 'The paperclip may be a plain comment icon, not a file attachment annotation. The tool lists only annotations and catalog entries that really contain an embedded file.',
      },
    ],
  },
  article: {
    heading: 'Getting the files out of a PDF without trusting their names',
    paragraphs: [
      'PDFs can hold other files. An e-invoice may carry its data as an XML file, an engineering report may carry the spreadsheet behind its charts, and a portfolio may wrap several documents in one. Viewers show these in an attachments panel, but many hide the panel by default and some mobile viewers do not show it at all. This page lists every embedded file it can find and gives each one a Download button.',
      'It looks in two places. The first is the EmbeddedFiles name tree in the document catalog, which holds document-level attachments. The second is the annotations on each page, where a FileAttachment annotation pins a file to a spot on that page. Both point to the same kind of object, a file specification with the data in an embedded stream. The tool unpacks the stream and reports its size. For an annotation, it also gives the page number.',
      'The names need care. The name of an attachment is whatever the author typed, and an author can type ../../.bashrc or a name with invisible control characters. The name is shown on the page as plain text, never as markup. When you download, the tool keeps only the last part of the path, removes control characters and characters Windows forbids, drops a leading dot so the file is not hidden, and caps the length at 120 characters. The file is offered as a plain binary download, so the browser does not try to open or show it.',
      'For a clean report made by a script, the result is short: no attachments. That is the most common answer, and it is useful to know. A PDF that arrives by email with an attachment called invoice.pdf.exe is the opposite case, and seeing its name here before anyone double-clicks it is the point.',
      'The tool has limits. It finds files stored in the two standard places, and not data hidden in other ways, such as inside an image or after the end of the file. It cannot read attachments in a password-protected PDF until the password is removed. If a stream uses a compression method the reader does not support, the file is listed but cannot be downloaded. And it does not scan what it extracts, so use your antivirus.',
    ],
  },
};

export default copy;
