import type { ToolCopy } from '../types';

/** vCard QR Code: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'vCard QR Code Generator: Contact Card QR, Free | YappyKit',
  seoDescription:
    'Put your name, phone, email and website in a QR code that saves you as a contact when scanned. Standard vCard 3.0, SVG and PNG downloads, made on your device with no sign-up.',
  heroTitle: 'vCard QR Code',
  heroNote:
    'Fill in the details you want to share. Scanning the code offers to save you as a contact, with no typing. Empty fields are left out, so the code stays as small as it can.',
  content: {
    howItWorks: [
      'A vCard is the plain-text contact format that phones, Outlook and Gmail all import. This page writes version 3.0, which phone cameras read most widely, and puts that text in a QR code.',
      'Each field becomes one line, such as TEL;TYPE=CELL:+44 7700 900123. Commas, semicolons, backslashes and line breaks inside a value are escaped, as the vCard standard asks, so an organisation like "Smith, Jones & Co" arrives intact.',
      'Only the fields you fill in are written. Every extra line adds modules to the code, and a denser code needs a bigger print to scan well, so leaving out what nobody needs is a real gain.',
    ],
    steps: [
      'Type a name, an organisation, or both. A card needs at least one of them.',
      'Add the phone numbers, email, website and address you want to share.',
      'Choose where the code will be used, then scan it with your phone to check the contact it offers to save.',
      'Download it as SVG for business cards and print, or as PNG for slides and email signatures.',
    ],
    tips: [
      'Write phone numbers with the country code, such as +44 or +1. The contact then works for people calling from abroad.',
      'Skip the postal address unless people really need it. It is often the longest part of the card and makes the code noticeably denser.',
      'On a business card, a code about 2 cm wide works well for a short card. A full card with an address needs more room.',
      'The vCard text inside the code is shown under the form, so you can copy it into a .vcf file as well.',
    ],
    faqs: [
      {
        q: 'What happens when someone scans the code?',
        a: 'The phone camera recognises the contact card and offers to add it to Contacts. On iPhones and current Android phones that is built in. Nothing is saved until the person taps to save it.',
      },
      {
        q: 'Why vCard 3.0 and not 4.0?',
        a: 'Version 3.0 is the one phone cameras and contact apps read most reliably. Version 4.0 is newer but adds little for a contact card, and some readers still ignore it.',
      },
      {
        q: 'Can I add a photo or logo to the contact?',
        a: 'No. A photo would have to be stored inside the code as text, which needs far more room than a QR code has. Contacts saved from a code have no picture.',
      },
      {
        q: 'Are my details uploaded?',
        a: 'No. The card and the code are made by JavaScript in this tab. Nothing you type is sent, logged or stored.',
      },
    ],
  },
  article: {
    heading: 'Fitting a contact card on a business card without making the code too dense',
    paragraphs: [
      'Picture a designer, Priya Shah, ordering new business cards. She wants a QR code on the back that saves her as a contact. She fills in her first and last name, the studio name Northwind Design, her job title Studio Lead, her mobile number +44 7700 900123, her email and the studio website. The page writes a vCard of ten lines, 215 bytes in all, and shows the text so she can read it.',
      'Those 215 bytes decide the size of the code. With "Printed small" chosen, the code is version 9: 53 modules a side, at level L. With "Screen or paper" it becomes version 11, 61 modules a side, at level M. Business cards are small and get carried in wallets, but they are not scrubbed, so Priya picks "Printed small". At 2.5 cm wide, with the 4-module border on each side, each module is about 0.4 mm. That reads well from a phone held close, which is how people scan a card.',
      'Then she is tempted to add the studio address and a note. With 12 Harbour Road, Bristol, the postcode, the country and a one-line note, the card grows to 347 bytes. Even at level L the code jumps to version 12, 65 modules a side, and each module on the same 2.5 cm card gets smaller. She drops the note and the address, because people who need them can find them on the website. The smaller code is the one that scans first time.',
      'Before sending the file to the printer she scans the code on screen with her phone. The phone offers to create a contact named Priya Shah, with Northwind Design as the company and every field in the right place. She downloads the SVG, which stays sharp at any print size, and places it on the back of the card with clear white space around it.',
      'This tool has limits. It writes vCard 3.0 text only, with one mobile number, one work number, one email and one address; contacts with many of each need a .vcf file instead. It cannot add a photo. It does not check that a phone number or email is real. Long lines are not folded, which the standard allows and readers accept. And how a contact is saved, which fields show and in what order, is up to the phone that scans it.',
    ],
  },
};

export default copy;
