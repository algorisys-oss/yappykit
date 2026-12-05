import type { ToolCopy } from '../types';

/** Sign a PDF: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Sign a PDF: Draw, Type or Upload Your Signature | YappyKit',
  seoDescription:
    'Add your handwritten signature to a PDF: draw it, type it or upload a picture, then place it with an optional name and date. Runs in your browser; nothing is uploaded.',
  heroTitle: 'Sign a PDF',
  heroNote:
    'Draw, type or upload your signature and place it on a PDF, with your name and the date if you want them. This is a visual signature, like signing a printout. The PDF stays in this browser tab.',
  content: {
    howItWorks: [
      'Your signature becomes a small picture with a transparent background. Draw it with a mouse, pen or finger, type your name in a handwriting style, or upload a photo or scan of it. A photo of ink on white paper can have the white removed, so only the ink lands on the page.',
      'You place the signature on the page you choose and size it by dragging, with the arrow keys, or by typing its position in points. A printed name and the date can go beneath it as ordinary text.',
      'When you sign, the picture is drawn into the page of the PDF itself, in a background thread of your browser. Everything else in the file stays as it was, including its text, links, bookmarks and form fields.',
    ],
    steps: [
      'Choose the PDF, or paste it with Ctrl+V.',
      'Draw, type or upload your signature, then press Place signature.',
      'Pick the page, then drag the signature onto the signature line. Add your printed name or the date if the document asks for them.',
      'Press Sign the PDF and download the signed copy.',
    ],
    tips: [
      'Sign large on the pad. The signature is cropped to the ink and scaled down, so a big signature stays smooth on the page.',
      'For an uploaded photo, use flat, even light and dark ink. Shadows and grey paper are not removed by the white-background option.',
      'Blue ink makes it easy for the recipient to see which parts were signed by hand.',
      'The PDF and your signature stay in your browser; nothing is uploaded.',
    ],
    faqs: [
      {
        q: 'Is this a legally valid electronic signature?',
        a: 'It is a picture of your signature, the same as signing a printout and scanning it. Many everyday documents accept that: a permission slip, a rental form, an agreement between people who know each other. It is not a certificate-based digital signature. It does not prove who signed, and it shows nothing if the file is changed later. Where a contract, a tender, a court or a tax office asks for a digital or qualified electronic signature, use the service it names.',
      },
      { q: 'Is my PDF or my signature uploaded?', a: 'No. The PDF is read and written in this browser tab, and the signature picture never leaves it. Nothing is stored after you close the page.' },
      { q: 'Can I sign on a page other than the first?', a: 'Yes. Choose the page from the Page list. The signature, name and date move to that page together.' },
      { q: 'Can the typed signature use my own font?', a: 'It uses handwriting fonts already installed on your device, such as Segoe Script on Windows or Snell Roundhand on a Mac. No font is downloaded, so the style can look different on another computer. The PDF keeps the picture you saw.' },
      { q: 'Can someone remove my signature from the PDF?', a: 'It is drawn into the page, not added as a comment, so a viewer cannot simply hide or delete it. Anyone with a PDF editor can still cover or copy it, as they could with a scanned signature.' },
    ],
  },
  article: {
    heading: 'A picture of a signature is not a digital signature, and when the difference matters',
    paragraphs: [
      'Two quite different things are called signing a PDF. The first, which this tool does, puts a picture of your handwritten signature on the page. It carries exactly the evidence that a signed and scanned printout carries: a mark that looks like yours, put there by someone who had the document. The second is a cryptographic digital signature. There, software uses a private key that belongs to a certificate issued to you to compute a value over the exact bytes of the file and stores it inside the PDF. A reader can then check two things: that the certificate was issued to the named person, and that not one byte of the document has changed since. This page cannot do either of those, and it says so on the page.',
      'Which one you need depends on who will rely on the signature and how much is at stake. For most everyday paperwork a visual signature is what is being asked for: a school form, a landlord’s inventory, a freelancer’s quote accepted by email, a delivery note. The person receiving it knows you, and the email it arrived with is part of the record. A certificate-based signature matters when the recipient must be able to prove later, perhaps to a court, who signed and that the text was not altered. Examples are company filings, many tenders and procurement portals, notarial and court documents, and the qualified electronic signatures defined by the EU eIDAS rules. Those processes name the signing service they accept, and a picture will be refused.',
      'The signature picture is prepared on the page. A drawn signature is a set of strokes on a transparent canvas, so there is no background to remove. An uploaded image goes through a simple threshold: a pixel whose darkest colour channel is still very light counts as paper and becomes transparent, and everything else is kept with its own colour. Blue ink survives because its blue channel is bright but its red channel is not, so the darkest channel stays low. The picture is then cropped to the ink with a few pixels to spare, which is what lets a small signature be placed without a white box around it.',
      'Placing works in fractions of the page as you see it, and the PDF library converts that into the page’s own coordinates when it writes the file. That conversion matters for scanned documents. Their pages are often stored sideways with a rotation flag, and their visible area often does not start at the corner of the page. The signature is drawn through one transform that undoes both, so it lands upright where you put it. The name and date are set in Helvetica, one of the fonts every PDF reader has built in, so the file needs no embedded font.',
      'The limits are part of the answer. The signature is part of the page content, so it cannot be verified, and anyone with a PDF editor could copy it to another document. Keep the signed file and the email you sent it with if you may need to show what you signed. A PDF locked with a password must be unlocked before it can be signed here. A PDF that already carries a digital signature can be signed visually, but writing the new copy breaks that earlier signature, so keep the original as well. The typed styles come from fonts on your own device, and a device with none of them falls back to its generic cursive face. The date is today’s date from your device clock, written with the month in words so that no reader mistakes 5 December for 12 May.',
    ],
  },
};

export default copy;
