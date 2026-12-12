import type { ToolCopy } from '../types';

/** Unlock PDF: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Unlock PDF: Remove Password or Restrictions | YappyKit',
  seoDescription:
    'Remove a PDF password or lift print, copy and edit restrictions in your browser. Restrictions come off with no password; nothing is uploaded.',
  heroTitle: 'Unlock a PDF',
  heroNote:
    'Choose a PDF to take the lock off it. A file that only blocks printing, copying or editing is unlocked with no password at all. The PDF is processed on your device and never uploaded.',
  content: {
    howItWorks: [
      'A locked PDF carries one of two different locks, and they are not the same job. A permissions lock lets anyone open the file but blocks printing, copying or editing. An open-password lock encrypts the whole file, so it will not open at all until the password is typed.',
      'This page tries the free case first. The moment you choose a file it attempts to remove the lock with no password. For a permissions-only PDF that works, because the file already opens for everyone. There was never a secret to know, only a flag telling readers to behave. You get a clean copy with printing, copying and editing allowed.',
      'If the file needs a password just to open, the no-password attempt fails and a password box appears. Enter the password and the page removes it, handing back a copy that opens with no password. Everything happens inside this browser tab; the file and the password never leave your device.',
    ],
    steps: [
      'Choose the PDF, or drop or paste it onto the page.',
      'If it only had usage restrictions, it is unlocked straight away, so download the result.',
      'If it asks for a password, type the password it needs to open, then press Unlock.',
      'Open the downloaded file and check that you can now print, copy or edit it.',
    ],
    tips: [
      'No upload means no server is brute-forcing anything. If you have lost the password a file needs to open, this page cannot recover it, and neither can any honest tool.',
      'Removing a permissions lock is the legitimate "I do not have the password" case: the file opens for everyone already, so lifting its print and copy limits needs no password.',
      'To put a password back on a PDF, use the PDF Password tool. To set your own print or copy limits, use Restrict PDF Permissions.',
      'The unlocked copy is a new file; your original is left untouched.',
    ],
    faqs: [
      {
        q: 'Can you unlock a PDF without the password?',
        a: 'It depends on the lock. If the PDF only restricts printing, copying or editing but still opens for anyone, then yes: this page removes those restrictions with no password. If the PDF needs a password just to open, no: the file is encrypted with that password, and there is no honest way to open it without it.',
      },
      {
        q: 'I lost the password my PDF needs to open. Can this recover it?',
        a: 'No. Recovering or guessing an open password is password cracking, and this tool does not do it. Nothing is uploaded, so there is no server trying passwords either. Your options are to get the password from whoever made the file, or use a dedicated password-recovery program.',
      },
      {
        q: 'Is my PDF or password uploaded anywhere?',
        a: 'No. The file is read and rebuilt inside this browser tab on your device, and any password you type stays here too. A locked PDF often holds something private, which is exactly why nothing on this page is sent to a server.',
      },
      {
        q: 'What is the difference between this and Restrict PDF Permissions?',
        a: 'This page takes locks off. Restrict PDF Permissions puts them on. It sets print, copy and edit limits with an owner password. The PDF Password tool adds or removes the password a file needs to open.',
      },
    ],
  },
  article: {
    heading: 'Two locks that look alike',
    paragraphs: [
      'The word "locked" hides two very different things a PDF can do, and knowing which one you have decides whether it can be unlocked at all. The first is a permissions lock. The file opens for anyone with a single click, but the author set flags that ask readers not to print it, not to copy its text, or not to change it. These flags are enforced by the reader, not by secrecy: the document still tells every reader how to open itself. Lifting them needs no password, and that is the case this page clears the instant you drop a file in.',
      'The second is an open password, also called a user password. Here the whole file is encrypted, and the password is the key. Without it the bytes are scrambled and no reader can show a single page. This is the lock people mean when they ask to "unlock a PDF I do not have the password for", and it is the one no honest tool can pick. If a website offers to remove an open password you do not know, it is either uploading your file to brute-force it elsewhere or it cannot actually do it.',
      'So the page behaves the way an honest answer would. It tries the no-password route first and tells you plainly when it worked: the restrictions are gone, print and copy and edit are yours again. When the file needs a password to open, it asks for that password rather than pretending, and it says in as many words that a password you do not have cannot be worked around here, because the file is encrypted with it.',
      'All of this runs on your device. A locked PDF is usually locked because it matters, whether a contract, a statement or a scan of something personal, so uploading it to a stranger to unlock is the opposite of what you want. The engine that does the work, qpdf, is compiled to run inside this browser tab. Your file stays with you, the unlocked copy is written next to it, and the original is never changed.',
      'If you are on the other side of this and want to lock a PDF, two tools pair with this one. PDF Password adds or removes the password a file needs to open. Restrict PDF Permissions sets print, copy and edit limits with an owner password, which is the permissions lock described above, the kind this page can later take back off with no password.',
    ],
  },
};

export default copy;
