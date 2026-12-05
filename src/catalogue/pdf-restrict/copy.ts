import type { ToolCopy } from '../types';

/** Restrict PDF Permissions: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Restrict PDF Permissions: Block Printing and Copying | YappyKit',
  seoDescription:
    'Stop a PDF being printed, copied or edited while anyone can still open it. The limits are checked after saving. Nothing is uploaded.',
  heroTitle: 'Restrict PDF Permissions',
  heroNote:
    'Let people open and read a PDF, but ask their reader to block printing, copying or editing. The file is changed in this tab and is not uploaded.',
  content: {
    howItWorks: [
      'The PDF is encrypted with AES-256 by qpdf, compiled to run in your browser, with an empty password to open it. Anyone can still open and read it.',
      'The permissions you choose are written into the file and guarded by a second password, the one that lifts the limits. You can type your own or let the tool make a random one.',
      'The restricted file is then opened again with pdf.js, a widely used PDF engine, and the page lists the permissions it finds in the file, blocked and allowed.',
    ],
    steps: [
      'Choose a PDF, or paste one with Ctrl+V.',
      'Pick what readers should be able to do: read on screen only, read and print, or stop copying and editing.',
      'Change the detailed limits if you want your own mix, such as printing at low resolution only.',
      'Press Restrict PDF, check the list of what is blocked, keep the password if you may need it, and download the file.',
    ],
    tips: [
      'Read and print suits a handout or a price list that people may print but should not copy into their own documents.',
      'Low resolution printing lets someone print a draft, but not a clean copy to pass off as the original.',
      'Comments and form filling can stay allowed while editing is blocked, which suits a form people must fill in but not change.',
      'Keep your original file. It has no limits, so you never need the password to change it.',
    ],
    faqs: [
      { q: 'Can people still open the PDF?', a: 'Yes. The file opens without a password in any PDF reader. Only the actions you blocked are refused by readers that respect the limits.' },
      { q: 'Do these limits really stop copying?', a: 'They stop it in readers that follow the PDF rules, such as Adobe Acrobat and the viewers built into Chrome and Edge. Firefox’s built-in viewer ignores them unless its pdfjs.enablePermissions setting is turned on. They do not stop a determined person: a program that ignores the rules, or a screenshot, gets past them. For real privacy, give the file a password to open it instead.' },
      { q: 'What is the password for, then?', a: 'It is the owner password. A reader that is given it lifts the limits, so you or someone you trust can print or edit the file later. Readers never need it just to open the file.' },
      { q: 'Why can screen readers still read it?', a: 'With AES-256 the PDF standard keeps text extraction for accessibility allowed, so people who use screen readers are not shut out. The tool shows this in the list of what is still allowed.' },
      { q: 'Why does my PDF get refused?', a: 'It already has a password or limits. Changing limits someone else set, without their password, is not something this tool does. If it is your file, remove the password with the password tool first.' },
      { q: 'Is my PDF uploaded?', a: 'No. The encryption, and the check that reads the file back, both run inside your browser tab.' },
    ],
  },
  article: {
    heading: 'What PDF permissions do, and what they cannot do',
    paragraphs: [
      'A PDF can carry two different passwords, and they do different jobs. The user password is the one people mean by a protected PDF: without it, the file does not open at all. The owner password is different. It guards a set of permission flags that say whether the document may be printed, copied from, edited, commented on, or have its pages rearranged. This tool sets the second kind only. The user password is left empty, so the file opens for everyone, and the flags are locked behind an owner password.',
      'When someone opens the file, their PDF reader reads the flags and greys out what is blocked. In Chrome and Edge a file with printing blocked will not print. Firefox’s built-in viewer is the notable exception: it ignores the flags unless a setting, pdfjs.enablePermissions, is turned on. In Adobe Acrobat the menu items for printing, copying and editing are disabled, and the document properties list each permission as not allowed. Printing can also be limited rather than refused: low resolution printing lets a reader print a degraded copy, useful for a draft people may read on paper but should not reproduce.',
      'Here is a worked example. A tutor shares a 12-page answer key with students. They choose Read on screen only, leave the password field empty, and press Restrict PDF. The tool encrypts the file with AES-256 and an empty open password, then opens the result again with pdf.js and reports: blocked, printing, copying text and images, editing pages and content, comments and form filling; still allowed, reading by screen readers. It also shows the random password it made, in case the tutor wants to lift the limits later. The original file on the tutor’s computer is unchanged.',
      'The honest part is the limit of all this. Permission flags are a request built into the PDF format, and they work because reader software chooses to obey them. The file itself is readable by anyone who opens it, so a program written to ignore the flags can copy the text or print the pages, and free tools that strip the flags are easy to find. A screenshot needs no tool at all. Treat restrictions as a clear statement of how you want the document used, and a barrier for ordinary readers, not as protection for a secret. For a document that must stay private, a password to open it is the right tool.',
      'A few other limits are worth knowing. A PDF that already has a password or limits is refused, because rewriting another person’s limits is not this tool’s job; if the file is yours, remove its password first. Screen reader access stays on, because the PDF standard keeps it on with AES-256 encryption. Some very old readers do not support AES-256 and cannot open the file at all. And the tool needs a browser with cross-origin isolation and WebAssembly, which every current major browser has.',
    ],
  },
};

export default copy;
