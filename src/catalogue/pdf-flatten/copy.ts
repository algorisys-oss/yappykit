import type { ToolCopy } from '../types';

/** Flatten PDF: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Flatten PDF Form: Make Filled Fields Permanent | YappyKit',
  seoDescription:
    'Flatten a filled PDF form so its answers become part of the page and can no longer be edited. Runs on your device, and the PDF is never uploaded.',
  heroTitle: 'Flatten PDF Form',
  heroNote:
    'Choose a filled PDF form to turn its fields into ordinary page content, so nobody can change the answers. The file is flattened on this device and never uploaded.',
  content: {
    howItWorks: [
      'A fillable PDF keeps each answer in a form field that sits on top of the page. Anyone with a PDF viewer can click it and type something else. Flattening draws each field into the page itself and removes the field.',
      'This tool uses pdf-lib, in a background worker. First it draws a fresh appearance for any field that needs one, using Helvetica for the text. Then it places each field’s appearance on its page as a drawing and deletes the field.',
      'The result looks the same as the filled form, but there is no form left. The answers cannot be edited, and the file no longer counts as fillable.',
      'Comments, links, highlights and other annotations that are not form fields are left as they are.',
    ],
    steps: [
      'Fill in the form in your PDF viewer and save it.',
      'Choose the saved PDF here, drop it on the page, or paste it.',
      'Check the number of fields the page reports.',
      'Download the flattened copy, saved as name-flattened.pdf, and open it to check the answers.',
    ],
    tips: [
      'Keep the fillable original. A flattened copy cannot be turned back into a form.',
      'If the PDF has no form fields, the page says so and offers no download, because there is nothing to flatten.',
      'Flatten as the last step before you send a form. Any change after that has to be made on the original.',
      'Check every page of the result. A field that looked empty in your viewer will be empty in the drawing too.',
    ],
    faqs: [
      {
        q: 'Is my PDF uploaded to flatten it?',
        a: 'No. The PDF is read, flattened and saved by JavaScript in this tab, in a background worker. Nothing is sent to a server.',
      },
      {
        q: 'What happens to a digital signature?',
        a: 'A signature field is flattened like the others. Its visible picture stays on the page as a drawing, but the file is no longer signed. Any change to a signed PDF breaks the signature anyway, so flatten before signing, not after.',
      },
      {
        q: 'Are comments and annotations flattened too?',
        a: 'No. Only form fields are flattened. Comments, sticky notes, highlights and links stay as annotations that a viewer can show, hide or remove.',
      },
      {
        q: 'Why did flattening fail?',
        a: 'pdf-lib has to draw each field. A field with no appearance that it cannot draw stops the job. So does text it cannot write in Helvetica, such as Chinese or Arabic, in a field whose appearance has to be drawn again.',
      },
    ],
  },
  article: {
    heading: 'Why a filled form should be flattened before you send it',
    paragraphs: [
      'A filled PDF form is still a form. Say you fill in a rental application with your name, your income of 42,000 and the date, then email it. Anyone who opens it can click the income field and type 24,000, and the file gives no sign that it was changed. Flattening closes that gap. Choose the filled PDF here and the page reports how many fields it found, for example "12 fields". The copy you download shows the same answers, drawn into the pages, with no fields left to edit.',
      'The work is done by pdf-lib, in a background worker. First it draws a fresh appearance for any field whose look is out of date, using Helvetica for text. Then, for each field, it takes that appearance, places it on its page as a drawing at the field’s position, and deletes the field from the form. The page content now contains the answer, the same way it contains the printed questions. Nothing is uploaded.',
      'Not everything on top of a page is a form field. Comments, sticky notes, highlights and links are annotations of other kinds, and this tool leaves them alone. A signature field is a form field, so it is flattened: its visible picture stays as a drawing, but the cryptographic signature is gone and the file is no longer signed. Any change to a signed PDF would break the signature anyway. Flatten first, then sign.',
      'If the PDF has no form fields, the page says so and offers nothing to download. A copy identical to the original would only be confusing. Keep the fillable original either way, because a flattened file cannot be turned back into a form.',
      'The tool has limits. pdf-lib has to be able to draw every field. A field with no appearance that it cannot draw stops the job with an error. Helvetica only covers Western European characters, so a field holding Chinese, Arabic or Cyrillic text that needs a fresh appearance cannot be drawn either. Fields whose saved appearance is up to date are copied as they are. A password-protected PDF cannot be read until the password is removed.',
    ],
  },
};

export default copy;
